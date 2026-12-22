import { useEffect, useRef, useState } from "react";
import FlagIcon from "../../../../../../../shared/icons/FlagIcon";
import type { TaskFieldView } from "../types";
import {
  TASK_PRIORITIES,
  getPriority,
} from "../../../../../../../shared/components/PriorityBadge/priorityMeta";
import PriorityOptions from "../../../../../shared/task-fields/PriorityOptions";

export default function TaskPriorityCell({ view }: { view: TaskFieldView }) {
  const { task, onPatch } = view;
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handle(event: MouseEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const hasPriority = task.priority !== null && task.priority !== undefined;
  const currentPriority = getPriority(task.priority);
  const priorities = Object.values(TASK_PRIORITIES).map((item) => ({
    code: item.code,
    name: item.label,
  }));

  return (
    <td className="h-9">
      <div ref={container} className="relative h-full w-full">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-full w-full items-center gap-1.5 rounded-md border border-transparent px-2 text-xs text-neutral-700 hover:border-neutral-300 dark:text-neutral-300 dark:hover:border-neutral-700"
        >
          <FlagIcon
            className={`size-4 shrink-0 ${hasPriority ? currentPriority.textClass : "text-neutral-400"}`}
            fill={hasPriority}
          />
          {hasPriority && (
            <span className="truncate">{currentPriority.label}</span>
          )}
        </button>
        {open && (
          <div className="popup absolute left-0 top-full mt-1 w-44">
            <PriorityOptions
              priorities={priorities}
              value={task.priority ?? null}
              onChange={(value) => {
                void onPatch(task, { priority: value });
                setOpen(false);
              }}
            />
          </div>
        )}
      </div>
    </td>
  );
}
