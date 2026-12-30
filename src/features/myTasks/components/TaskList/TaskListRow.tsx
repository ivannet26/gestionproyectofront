import { createElement } from "react";
import PriorityBadge from "../../../../shared/components/PriorityBadge/PriorityBadge";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import type { MyTaskRow } from "../../types";
import { formatShortDate } from "../../utils/format";

interface TaskListRowProps {
  task: MyTaskRow;
  date: "dueDate" | "updatedAt";
  showPriority: boolean;
  onOpen: (task: MyTaskRow) => void;
}

export default function TaskListRow({
  task,
  date,
  showPriority,
  onOpen,
}: TaskListRowProps) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(task)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800/60"
      >
        {showPriority ? (
          <span className="shrink-0">
            <PriorityBadge priority={task.priority} />
          </span>
        ) : (
          createElement(getIcon(task.icon), {
            className: "size-4 shrink-0 text-neutral-400 dark:text-neutral-500",
            fill: true,
          })
        )}
        <span className="min-w-0 truncate text-xs text-neutral-700 dark:text-neutral-200">
          {task.name}
        </span>
        <span className="max-w-32 min-w-0 shrink-0 truncate text-xs text-neutral-500 dark:text-neutral-400">
          {task.project}
        </span>
        <span className="ml-auto shrink-0 text-xs text-neutral-400 dark:text-neutral-500">
          {formatShortDate(task[date])}
        </span>
      </button>
    </li>
  );
}
