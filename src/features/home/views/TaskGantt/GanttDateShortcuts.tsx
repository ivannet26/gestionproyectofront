import { addCalendarDays, calendarDate } from "../../utils/calendarDate";
import { projectToday } from "../../utils/taskGrouping";

const shortDate = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short" });

export default function GanttDateShortcuts({
  min,
  max,
  canClear,
  onSelect,
}: {
  min?: string;
  max?: string;
  canClear: boolean;
  onSelect: (date: string) => void;
}) {
  const today = projectToday();
  const daysToMonday = ((8 - calendarDate(today).getDay()) % 7) || 7;
  const shortcuts = [
    { label: "Hoy", offset: 0 },
    { label: "Mañana", offset: 1 },
    { label: "Semana siguiente", offset: daysToMonday },
    { label: "2 semanas", offset: 14 },
    { label: "4 semanas", offset: 28 },
  ];

  return (
    <div role="group" aria-label="Accesos rápidos" className="grid grid-cols-2 content-start gap-1 min-w-0 sm:relative sm:grid-cols-1 sm:pr-2 sm:after:absolute sm:after:inset-y-0 sm:after:-right-1 sm:after:w-px sm:after:translate-x-1/2 sm:after:bg-neutral-200 dark:sm:after:bg-neutral-700">
      {shortcuts.map(({ label, offset }) => {
        const value = addCalendarDays(today, offset);
        return (
          <button
            key={label}
            type="button"
            disabled={Boolean((min && value < min) || (max && value > max))}
            className="flex justify-between gap-2 rounded-md px-2 py-1.5 text-left hover:bg-neutral-100 focus-visible:outline-2 disabled:opacity-45 dark:hover:bg-neutral-800"
            onClick={() => onSelect(value)}
          >
            <span>{label}</span>
            <span className="shrink-0 text-neutral-500 dark:text-neutral-400">{shortDate.format(calendarDate(value))}</span>
          </button>
        );
      })}
      {canClear && (
        <button type="button" className="rounded-md px-2 py-1.5 text-left text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 dark:text-neutral-400 dark:hover:bg-neutral-800" onClick={() => onSelect("")}>
          Quitar fecha límite
        </button>
      )}
    </div>
  );
}
