import { useCallback, useMemo, useRef, useState, type WheelEvent } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";

import type {
  Project,
  ProjectCatalogs,
  Task,
  TaskActionKind,
  TaskGroupingPreferences,
  TaskListGroup,
  TaskPatchPayload,
  TaskStatePayload,
} from "../../../types";
import TaskBoardCard, { type TaskCardView } from "./TaskBoardCard";
import TaskBoardColumn from "./TaskBoardColumn";

interface TaskBoardProps {
  project: Project;
  tasks: Task[];
  groups: TaskListGroup[];
  visibleIds: Set<number>;
  searching: boolean;
  preferences: TaskGroupingPreferences;
  catalogs: ProjectCatalogs;
  expandedParents: Set<number>;
  onToggleParent: (id: number) => void;
  onAction: (
    kind: TaskActionKind | "create",
    id: number,
    extra?: { stateCode?: string; estadoId?: number },
  ) => void;
  onState: (task: Task, data: TaskStatePayload) => Promise<void>;
  onPatch: (task: Task, data: TaskPatchPayload) => Promise<void>;
}

export default function TaskBoard({
  project,
  tasks,
  groups,
  visibleIds,
  searching,
  preferences,
  catalogs,
  expandedParents,
  onToggleParent,
  onAction,
  onState,
  onPatch,
}: TaskBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const projectStates = useMemo(() => [...(project.estados ?? [])].sort((a, b) => a.orden - b.orden || a.id - b.id), [project.estados]);
  const stateGrouping = preferences.mode === "state" && projectStates.length > 0;

  const taskById = useMemo(
    () => new Map(tasks.map((task) => [task.id, task])),
    [tasks],
  );

  const childrenMap = useMemo(() => {
    const map = new Map<number, Task[]>();
    for (const task of tasks) {
      if (
        task.parent_id !== null &&
        taskById.has(task.parent_id) &&
        visibleIds.has(task.id)
      ) {
        const branch = map.get(task.parent_id) ?? [];
        branch.push(task);
        map.set(task.parent_id, branch);
      }
    }
    return map;
  }, [tasks, taskById, visibleIds]);

  const activeTask = activeId != null ? (taskById.get(activeId) ?? null) : null;
  const activeParent =
    activeTask?.parent_id != null
      ? taskById.get(activeTask.parent_id)
      : undefined;

  const view: TaskCardView = {
    project,
    catalogs,
    childrenMap,
    expandedParents,
    searching,
    onAction: (...args) => onAction(...args),
    onPatch,
    onToggleChildren: onToggleParent,
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(Number(event.active.id));
  };

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveId(null);
      setOverId(null);
      if (!stateGrouping || !over) return;
      const task = taskById.get(Number(active.id));
      const targetId = Number(String(over.id).replace("estado:", ""));
      if (!task || !Number.isFinite(targetId) || task.estado_id === targetId) return;
      if (!task.permissions.state) return;
      await onState(task, { estado_id: targetId }).catch(() => undefined);
    },
    [stateGrouping, taskById, onState],
  );

  const handleBoardWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (event.shiftKey || !boardRef.current) return;
    const column = (event.target as HTMLElement).closest?.(
      ".board-column-scroll",
    );
    if (column) {
      const { scrollTop, scrollHeight, clientHeight } = column;
      const canScrollDown =
        event.deltaY > 0 && scrollTop + clientHeight < scrollHeight - 1;
      const canScrollUp = event.deltaY < 0 && scrollTop > 1;
      if (canScrollDown || canScrollUp) return;
    }
    if (event.deltaY !== 0) {
      boardRef.current.scrollLeft += event.deltaY;
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={(event) => void handleDragEnd(event)}
        onDragCancel={() => {
          setActiveId(null);
          setOverId(null);
        }}
        onDragOver={(event) =>
          setOverId(event.over ? String(event.over.id) : null)
        }
      >
        <div
          ref={boardRef}
          onWheel={handleBoardWheel}
          className="flex min-h-0 flex-1 items-start gap-4 overflow-x-scroll"
        >
          {(stateGrouping
            ? projectStates.map((estado) => ({
                key: `estado:${estado.id}`,
                name: estado.nombre,
                estado,
                items: tasks.filter((task) => task.estado_id === estado.id && task.parent_id === null && visibleIds.has(task.id)),
              }))
            : groups.map((group) => ({
                key: group.key,
                name: group.name,
                group,
                items: group.roots,
              }))).map((column) => {
            const estado = "estado" in column ? column.estado : undefined;
            const group = "group" in column ? column.group : undefined;
            return (
              <TaskBoardColumn
                key={column.key}
                group={group ?? { key: column.key, name: column.name, tokens: [], rank: 0, members: new Set(), visible: new Set(), roots: column.items }}
                estado={estado}
                mode={preferences.mode}
                tasks={column.items}
                taskById={taskById}
                view={view}
                isOver={Boolean(stateGrouping && estado && overId === `estado:${estado.id}`)}
                droppable={stateGrouping && Boolean(estado)}
                canCreate={stateGrouping && Boolean(estado) && project.permissions.create_tasks}
              />
            );
          })}
        </div>

        <DragOverlay>
          {activeTask ? (
            <TaskBoardCard
              task={activeTask}
              view={view}
              parent={activeParent}
              overlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
