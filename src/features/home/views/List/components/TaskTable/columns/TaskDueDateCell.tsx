import DatePicker from "../../../../../shared/DatePicker";
import { usePopup } from "../../../../../shared/task-popups/usePopup";
import CalendarIcon from "../../../../../../../shared/icons/CalendarIcon";
import type { TaskFieldView } from "../types";
import { formatTaskDate } from "../../../../../utils/taskHierarchy";

export default function TaskDueDateCell({ view }: { view: TaskFieldView }) {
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
          {task.due_date && (
            <span className="truncate">{formatTaskDate(task.due_date)}</span>
          )}
        </button>
        {open && (
          <div ref={panel} className="fixed z-50">
            <DatePicker
              value={task.due_date || ""}
              minDate={task.start_date || project.start_date || undefined}
              maxDate={parent?.due_date || project.end_date || undefined}
              onChange={(value) =>
                void onPatch(task, { due_date: value || undefined })
              }
              onClose={() => setOpen(false)}
            />
          </div>
        )}
      </div>
    </td>
  );
}
