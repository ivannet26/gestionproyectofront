import IdIcon from "../../../../shared/icons/IdIcon";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import type { Task } from "../../types";

interface TaskTitleProps {
  task: Task;
  subtasksCount?: number;
}

export default function TaskTitle({
  task,
  subtasksCount = 0,
}: TaskTitleProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-1.5 py-1 font-medium text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
          <IdIcon className="size-3.5 shrink-0" />
          <span>{task.id}</span>
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-1.5 py-1 font-medium text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
          <ListIcon className="size-3.5 shrink-0" />
          <span>
            {subtasksCount} {subtasksCount === 1 ? "subtarea" : "subtareas"}
          </span>
        </span>
      </div>

      <p className="break-words px-2 py-1.5 text-xl font-medium leading-snug tracking-tight text-neutral-900 dark:text-neutral-100">
        {task.name}
      </p>
    </div>
  );
}
