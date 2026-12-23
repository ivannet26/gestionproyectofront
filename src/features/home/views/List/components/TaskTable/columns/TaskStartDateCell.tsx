import CalendarIcon from "../../../../../../../shared/icons/CalendarIcon";
import { formatTaskDate } from "../../../../../utils/taskHierarchy";
import DatePicker from "../../../../../shared/DatePicker";
import { usePopup } from "../../../../../shared/task-popups/usePopup";
import type { TaskFieldView } from "../types";

export default function TaskStartDateCell({ view }: { view: TaskFieldView }) {
  const { task, project, parent, onPatch } = view;
  const { panel, trigger, open, setOpen } = usePopup();
  const minDate = parent?.start_date || project.start_date || undefined;
  const maxDate = task.due_date ?? undefined;

  return (
    <td className="h-9">
      <div className="relative flex h-full w-full items-center">
        <button
          ref={trigger}
          type="button"
          title="Fecha de inicio"
          onClick={() => setOpen(!open)}
          className="flex h-full w-full items-center gap-1.5 rounded-lg border border-transparent px-2 text-xs text-neutral-700 hover:border-neutral-300 dark:text-neutral-300 dark:hover:border-neutral-700"
        >
          <CalendarIcon
            className="size-4 shrink-0 text-neutral-400"
            fill={false}
          />
          {task.start_date && (
            <span className="truncate">{formatTaskDate(task.start_date)}</span>
          )}
        </button>
        {open && (
          <div
            ref={panel}
            className="fixed z-50 w-max max-w-full overflow-y-auto"
          >
            <DatePicker
              title="Fecha de inicio"
              value={task.start_date ?? ""}
              minDate={minDate}
              maxDate={maxDate}
              allowClear={false}
              onChange={(value) => {
                if (!value) return;
                void onPatch(task, {
                  start_date: value,
                  expected_calendar_revision: String(
                    task.calendar_revision || 1,
                  ),
                  calendar_intent_id: crypto.randomUUID(),
                }).catch(() => {});
              }}
              onClose={() => setOpen(false)}
            />
          </div>
        )}
      </div>
    </td>
  );
}
