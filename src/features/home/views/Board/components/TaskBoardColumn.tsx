import { useDndContext, useDroppable } from "@dnd-kit/core";
import type {
  ProyectoEstado,
  Task,
  TaskGroupingMode,
  TaskListGroup,
} from "../../../types";
import TaskBoardCard, { type TaskCardView } from "./TaskBoardCard";
import PlusIcon from "../../../../../shared/icons/actions/PlusIcon";
import FlagIcon from "../../../../../shared/icons/FlagIcon";
import UserIcon from "../../../../../shared/icons/user/UserIcon";
import CalendarIcon from "../../../../../shared/icons/CalendarIcon";
import TagIcon from "../../../../../shared/icons/TagIcon";
import { getPriority } from "../../../../../shared/components/PriorityBadge/priorityMeta";
import TaskStateBadge from "../../../../../shared/components/TaskStateBadge/TaskStateBadge";

export interface TaskBoardColumnState {
  nombre: string;
  icono?: string | null;
  color?: string | null;
}

interface TaskBoardColumnProps {
  group: TaskListGroup;
  estado?: ProyectoEstado;
  state?: TaskBoardColumnState;
  mode: TaskGroupingMode;
  tasks: Task[];
  taskById: Map<number, Task>;
  view: TaskCardView;
  droppable: boolean;
  canCreate: boolean;
}

export default function TaskBoardColumn({
  group,
  estado,
  state,
  mode,
  tasks,
  taskById,
  view,
  droppable,
  canCreate,
}: TaskBoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: estado ? `estado:${estado.id}` : group.key,
    disabled: !droppable,
  });
  const { active } = useDndContext();

  const isDropTarget =
    droppable &&
    isOver &&
    active != null &&
    !tasks.some((task) => task.id === Number(active.id));

  const color = state?.color || estado?.color || "#737373";
  const GroupIcon =
    mode === "priority"
      ? FlagIcon
      : mode === "assignees"
        ? UserIcon
        : mode === "labels"
          ? TagIcon
          : CalendarIcon;

  const handleCreate = () => {
    if (!estado) return;
    view.onAction("create", 0, {
      estadoId: estado.id,
      stateCode: estado.nombre,
    });
  };

  return (
    <section
      ref={setNodeRef}
      style={{ backgroundColor: `${color}1a` }}
      className="group/column flex max-h-full w-66 shrink-0 flex-col gap-1 rounded-xl p-2"
    >
      <header className="flex min-w-0 shrink-0 items-center gap-4 pt-0.5 pb-1.5">
        {state ? (
          <TaskStateBadge
            name={state.nombre}
            icon={state.icono}
            color={state.color}
          />
        ) : (
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200">
            <GroupIcon
              className={`size-3.5 shrink-0 ${mode === "priority" ? getPriority(group.priority).textClass : ""}`}
              fill={mode === "priority"}
            />
            <span className="truncate">{group.name}</span>
          </span>
        )}
        <span
          className="shrink-0 text-sm font-medium text-neutral-600 dark:text-neutral-300"
          style={state ? { color } : undefined}
        >
          {tasks.length}
        </span>

        {canCreate && estado && (
          <button
            type="button"
            aria-label="Añadir tarea"
            onClick={handleCreate}
            style={{ color }}
            className={`ml-auto inline-flex shrink-0 items-center justify-center rounded-md p-1 hover:bg-current/15 dark:brightness-125 ${
              isDropTarget
                ? "opacity-100"
                : "opacity-0 group-hover/column:opacity-100"
            }`}
          >
            <PlusIcon className="size-4" />
          </button>
        )}
      </header>

      <div className="board-column-scroll -mr-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
        {isDropTarget && (
          <div className="h-20 shrink-0 rounded-lg border border-neutral-300 bg-white dark:border-neutral-800 dark:bg-neutral-950" />
        )}
        {tasks.map((task) => (
          <TaskBoardCard
            key={task.id}
            task={task}
            view={view}
            parent={
              task.parent_id != null ? taskById.get(task.parent_id) : undefined
            }
            draggable={Boolean(estado)}
            dragPrefix={estado ? undefined : group.key}
          />
        ))}

        {canCreate && estado && (
          <button
            type="button"
            onClick={handleCreate}
            style={{ color }}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium hover:bg-current/15 dark:brightness-125"
          >
            <PlusIcon className="size-4" />
            <span>Añadir tarea</span>
          </button>
        )}
      </div>
    </section>
  );
}
