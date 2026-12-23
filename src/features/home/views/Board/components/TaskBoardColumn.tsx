import { createElement } from "react";
import { useDroppable } from "@dnd-kit/core";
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
import HashIcon from "../../../../../shared/icons/HashIcon";
import CalendarIcon from "../../../../../shared/icons/CalendarIcon";
import { getPriority } from "../../../../../shared/components/PriorityBadge/priorityMeta";
import { getIcon } from "../../../../../shared/icons/icon-catalog";

interface TaskBoardColumnProps {
  group: TaskListGroup;
  estado?: ProyectoEstado;
  mode: TaskGroupingMode;
  tasks: Task[];
  taskById: Map<number, Task>;
  view: TaskCardView;
  isOver: boolean;
  droppable: boolean;
  canCreate: boolean;
}

export default function TaskBoardColumn({
  group,
  estado,
  mode,
  tasks,
  taskById,
  view,
  isOver,
  droppable,
  canCreate,
}: TaskBoardColumnProps) {
  const { setNodeRef } = useDroppable({
    id: estado ? `estado:${estado.id}` : group.key,
    disabled: !droppable,
  });
  const color = estado?.color ?? "#737373";
  const GroupIcon =
    mode === "priority"
      ? FlagIcon
      : mode === "assignees"
        ? UserIcon
        : mode === "labels"
          ? HashIcon
          : CalendarIcon;
  return (
    <section
      ref={setNodeRef}
      style={{
        backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`,
      }}
      className={`flex max-h-full w-70 shrink-0 flex-col gap-2 rounded-xl p-2 ${isOver ? "ring-2 ring-inset ring-neutral-400" : ""}`}
    >
      <header className="flex min-w-0 shrink-0 items-center gap-4 px-1 py-1.5">
        {estado ? (
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200">
            <span style={{ color }} className="inline-flex shrink-0">
              {createElement(getIcon(estado.icono), { className: "size-4" })}
            </span>
            <span className="truncate">{estado.nombre}</span>
          </span>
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
          style={estado ? { color } : undefined}
        >
          {tasks.length}
        </span>
      </header>

      <div className="board-column-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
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
            onClick={() =>
              view.onAction("create", 0, {
                estadoId: estado.id,
                stateCode: estado.nombre,
              })
            }
            style={{ color }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium hover:bg-current/15 dark:hover:bg-current/15"
          >
            <PlusIcon className="size-4" />
            <span>Añadir tarea</span>
          </button>
        )}
      </div>
    </section>
  );
}
