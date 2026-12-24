import FlagIcon from "../../../../../../../shared/icons/FlagIcon";
import type { TaskFieldView } from "../types";
import { getPriority } from "../../../../../../../shared/components/PriorityBadge/priorityMeta";
import PriorityPopup from "../../../../../shared/task-popups/PriorityPopup/PriorityPopup";
import { usePopup } from "../../../../../shared/task-popups/usePopup";

export default function TaskPriorityCell({ view }: { view: TaskFieldView }) {
  const { task, catalogs, onPatch } = view;
  const { open, setOpen, trigger, panel } = usePopup();

  const hasPriority = task.priority !== null && task.priority !== undefined;
  const currentPriority = getPriority(task.priority);

  return (
    <td className="h-9">
      <div className="relative h-full w-full">
        <button
          ref={trigger}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-full w-full items-center gap-1.5 rounded-lg border border-transparent px-2 text-xs text-neutral-700 hover:border-neutral-300 dark:text-neutral-300 dark:hover:border-neutral-700"
        >
          <FlagIcon
            className={`size-4 shrink-0 ${hasPriority ? currentPriority.textClass : "text-neutral-400"}`}
            fill={hasPriority}
          />
          {hasPriority && <span className="truncate">{currentPriority.label}</span>}
        </button>
        {open && (
          <div ref={panel} className="fixed z-50">
            <PriorityPopup
              catalogs={catalogs}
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
