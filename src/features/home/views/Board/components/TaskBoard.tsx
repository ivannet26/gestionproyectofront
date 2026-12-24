import { useMemo, useRef, useState, type WheelEvent } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import type {
  Project,
  ProjectCatalogs,
  ProjectTaskState,
  ProyectoEstado,
  Task,
  TaskActionKind,
  TaskGroupingPreferences,
  TaskListGroup,
  TaskPatchPayload,
  TaskStatePayload,
} from "../../../types";
import TaskBoardCard, { type TaskCardView } from "./TaskBoardCard";
import TaskBoardColumn, { type TaskBoardColumnState } from "./TaskBoardColumn";
import { normalizeStateName } from "../../../../../utils/stateName";

function resolveColumnState(
  group: TaskListGroup,
  projectStates: ProyectoEstado[],
  legacyStates: ProjectTaskState[],
): TaskBoardColumnState | undefined {
  if (!group.stateCode) return undefined;
  const code = group.stateCode;
  const modern = projectStates.find(
    (state) =>
      String(state.id) === code ||
      normalizeStateName(state.nombre) === normalizeStateName(code),
  );
  if (modern) {
    return {
      nombre: modern.nombre,
      icono: modern.icono,
      color: modern.color,
    };
  }
  const legacy = legacyStates.find(
    (state) =>
      state.code === code ||
      normalizeStateName(state.name) === normalizeStateName(code),
  );
  if (legacy) {
    return {
      nombre: legacy.name,
      icono: legacy.tema?.icono,
      color: legacy.tema?.color ?? legacy.color,
    };
  }
  return { nombre: group.name, color: group.stateColor };
}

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

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const projectStates = useMemo(
    () =>
      [...(project.estados ?? [])].sort(
        (a, b) => a.orden - b.orden || a.id - b.id,
      ),
    [project.estados],
  );
  const legacyStates = project.task_states?.states ?? [];
  const stateGrouping =
    preferences.mode === "state" && projectStates.length > 0;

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
    onAction,
    onPatch,
    onToggleChildren: onToggleParent,
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!stateGrouping || !over) return;

    const overKey = String(over.id);
    if (!overKey.startsWith("estado:")) return;

    const task = taskById.get(Number(active.id));
    const targetId = Number(overKey.slice(7));
    if (
      !task ||
      !Number.isFinite(targetId) ||
      task.estado_id === targetId ||
      !task.permissions.state
    ) {
      return;
    }

    void onState(task, { estado_id: targetId }).catch(() => undefined);
  };

  const handleBoardWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (event.shiftKey || event.deltaX !== 0 || !boardRef.current) return;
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

  const orderedStates =
    preferences.order === "desc" ? [...projectStates].reverse() : projectStates;

  const columns = stateGrouping
    ? orderedStates.map((estado) => {
        const items = tasks.filter(
          (task) =>
            task.estado_id === estado.id &&
            task.parent_id === null &&
            visibleIds.has(task.id),
        );
        return {
          key: `estado:${estado.id}`,
          estado,
          state: {
            nombre: estado.nombre,
            icono: estado.icono,
            color: estado.color,
          },
          group: {
            key: `estado:${estado.id}`,
            name: estado.nombre,
            tokens: [],
            rank: 0,
            members: new Set<number>(),
            visible: new Set<number>(),
            roots: items,
          },
          tasks: items,
        };
      })
    : groups.map((group) => ({
        key: group.key,
        estado: undefined,
        state: resolveColumnState(group, projectStates, legacyStates),
        group,
        tasks: group.roots,
      }));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <DndContext
        sensors={sensors}
        onDragStart={(event) => setActiveId(Number(event.active.id))}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div
          ref={boardRef}
          onWheel={handleBoardWheel}
          className="flex min-h-0 flex-1 items-start gap-2 overflow-x-auto"
        >
          {columns.map((column) => (
            <TaskBoardColumn
              key={column.key}
              group={column.group}
              estado={column.estado}
              state={column.state}
              mode={preferences.mode}
              tasks={column.tasks}
              taskById={taskById}
              view={view}
              droppable={Boolean(column.estado)}
              canCreate={
                Boolean(column.estado) && project.permissions.create_tasks
              }
            />
          ))}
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
