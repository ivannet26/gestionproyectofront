import {
  PointerSensor,
  useDndContext,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type {
  CollisionDetection,
  DragEndEvent,
  DragMoveEvent,
  DragStartEvent,
} from "@dnd-kit/core";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { IApi } from "@svar-ui/react-gantt";
import type { Task } from "../../types";
import type { GanttRow, TaskGanttProps } from "./types";
import { ganttTreeDestination } from "./ganttTreeMove";

type Edge = Parameters<typeof ganttTreeDestination>[4];

export function useGanttTreeRow(id: number, enabled: boolean) {
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id,
    disabled: !enabled,
  });
  const { setNodeRef: setDropNode } = useDroppable({ id });
  const { collisions } = useDndContext();
  const setNode = useCallback(
    (node: HTMLDivElement | null) => {
      const row = node?.closest<HTMLElement>(".wx-row") ?? node;
      setNodeRef(row);
      setDropNode(row);
    },
    [setDropNode, setNodeRef],
  );

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element))
      return;
    const control = event.target.closest("button, input, select, [popover]");
    if (!control || control.hasAttribute("data-gantt-tree-drag"))
      listeners?.onPointerDown?.(event);
  }

  const collision = collisions?.[0];
  return {
    setNode,
    onPointerDown,
    isDragging,
    edge: collision?.id === id ? (collision.data?.edge as Edge) : undefined,
  };
}

export function useGanttTreeMove(
  props: TaskGanttProps,
  rows: GanttRow[],
  byId: Map<number, Task>,
  filtered: boolean,
  protectedView: boolean,
  api: IApi | null,
  step: (direction: number) => void,
) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const visible = useMemo(() => new Set(rows.map((row) => row.id)), [rows]);
  const dragPoint = useRef<{ x: number; y: number } | undefined>(undefined);
  const stop = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  function canMove(id: number) {
    const task = byId.get(id);
    return Boolean(
      !protectedView &&
        !props.actionsDisabled &&
        props.onMoveTask &&
        task?.permissions.edit &&
        task.move_revision,
    );
  }

  const collisionDetection: CollisionDetection = ({
    active,
    droppableContainers,
    pointerCoordinates: point,
  }) => {
    const source = byId.get(Number(active.id));
    if (!source || !canMove(source.id) || !point) return [];

    for (const container of droppableContainers) {
      const target = byId.get(Number(container.id));
      const node = container.node.current;
      const box = node?.getBoundingClientRect();
      if (
        !target ||
        !box?.height ||
        point.x < box.left ||
        point.x >= box.right ||
        point.y < box.top ||
        point.y >= box.bottom
      )
        continue;
      const board = node?.closest(".gm-task-gantt")?.getBoundingClientRect();
      const header = api?.getState()._scales?.height ?? 56;
      if (!board || point.y < board.top + header || point.y >= board.bottom)
        continue;
      const fraction = (point.y - box.top) / box.height;
      const edge =
        source.parent_id !== null &&
        target.parent_id === null &&
        fraction > 0.25 &&
        fraction < 0.75
          ? "inside"
          : fraction < 0.5
            ? "before"
            : "after";
      const destination = ganttTreeDestination(
        props.tasks,
        visible,
        source,
        target,
        edge,
        filtered,
      );
      if (destination)
        return [{ id: container.id, data: { edge, destination } }];
    }
    return [];
  };

  const stopScroll = useCallback(() => {
    clearInterval(stop.current);
    stop.current = undefined;
    dragPoint.current = undefined;
  }, []);
  useEffect(() => stopScroll, [stopScroll]);

  function start({ activatorEvent }: DragStartEvent) {
    stopScroll();
    if (!(activatorEvent.target instanceof Element) || !api) return;
    const board = activatorEvent.target.closest(".gm-task-gantt");
    if (!board) return;
    stop.current = setInterval(() => {
      const point = dragPoint.current;
      const box = board.getBoundingClientRect();
      const state = api.getState();
      if (!point || point.x < box.left || point.x >= box.left + state.gridWidth)
        return;
      const top = box.top + (state._scales?.height ?? 56);
      if (point.y >= top - 20 && point.y < top + 25) step(-1);
      if (point.y <= box.bottom + 20 && point.y > box.bottom - 25) step(1);
    }, 90);
  }

  function move({ activatorEvent, delta }: DragMoveEvent) {
    if (activatorEvent instanceof PointerEvent)
      dragPoint.current = {
        x: activatorEvent.clientX + delta.x,
        y: activatorEvent.clientY + delta.y,
      };
  }

  function end({ active, collisions }: DragEndEvent) {
    stopScroll();
    const source = byId.get(Number(active.id));
    const destination = collisions?.[0]?.data?.destination as
      | NonNullable<ReturnType<typeof ganttTreeDestination>>
      | undefined;
    if (!source?.move_revision || !destination || !canMove(source.id)) return;
    void props.onMoveTask?.(source.id, {
      mode: "hierarchy",
      parent_id: destination.parent,
      before_id: destination.before,
      expected_revision: source.move_revision,
      state_code: source.state_code,
    }).catch(props.onRetry);
  }

  return { sensors, canMove, collisionDetection, start, move, end, stopScroll };
}
