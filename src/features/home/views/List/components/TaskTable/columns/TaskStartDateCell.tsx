import DatePicker from "../../../../../shared/DatePicker";
import { usePopup } from "../../../../../shared/task-popups/usePopup";
import CalendarIcon from "../../../../../../../shared/icons/CalendarIcon";
import type { TaskFieldView } from "../types";
import { formatTaskDate } from "../../../../../utils/taskHierarchy";

export default function TaskStartDateCell({ view }: { view: TaskFieldView }) {
  const { task, project, parent, onPatch } = view;
  const { open, setOpen, trigger, panel } = usePopup();

  return (
    <td className="h-9">
      <div className="relative h-full w-full">
        <button
          ref={trigger}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-full w-full cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-2 text-xs text-neutral-700 hover:border-neutral-300 dark:text-neutral-300 dark:hover:border-neutral-700"
        >
          <CalendarIcon className="size-4 shrink-0 text-neutral-400" />
          {task.start_date && (
            <span className="truncate">{formatTaskDate(task.start_date)}</span>
          )}
        </button>
        {open && (
          <div ref={panel} className="fixed z-50">
            <DatePicker
              value={task.start_date || ""}
              minDate={parent?.start_date || project.start_date || undefined}
              maxDate={task.due_date || undefined}
              onChange={(value) =>
                void onPatch(task, { start_date: value || undefined })
              }
              onClose={() => setOpen(false)}
            />
          </div>
        )}
      </div>
    </td>
  );
}
