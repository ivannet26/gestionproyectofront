import Calendar from "../../shared/task-fields/Calendar";
import GanttDateShortcuts from "./GanttDateShortcuts";

const dateFields = ["start", "end"] as const;
type DateField = (typeof dateFields)[number];
interface Field {
  label: string;
  name: string;
  value: string;
  min?: string;
  max?: string;
  change: (value: string) => void;
}

export default function GanttRangeFields({
  fields,
  active,
  setActive,
  onPicked,
  warningBefore,
  busy,
}: {
  fields: Record<DateField, Field>;
  active: DateField | null;
  setActive: (field: DateField) => void;
  onPicked: (field: DateField) => void;
  warningBefore: string | null;
  busy: boolean;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {dateFields.map((id) => {
          const field = fields[id];
          const selected = active === id;
          return (
            <label key={id} className="grid min-w-0 gap-1">
              <span className={selected ? "font-medium text-neutral-900 dark:text-neutral-100" : "text-neutral-600 dark:text-neutral-400"}>
                {field.label}
              </span>
              <input
                data-panel-focus={selected || undefined}
                data-active={selected || undefined}
                type="date"
                name={field.name}
                value={field.value}
                min={field.min}
                max={field.max}
                required={id === "start"}
                disabled={busy}
                onFocus={() => setActive(id)}
                onClick={() => setActive(id)}
                onChange={(event) => field.change(event.target.value)}
                className="min-w-0 rounded-md border border-neutral-300 bg-neutral-50 data-[active]:border-sky-700 px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-sky-700 dark:border-neutral-600 dark:data-[active]:border-sky-400 dark:bg-neutral-800 dark:scheme-dark dark:focus-visible:outline-sky-300"
              />
            </label>
          );
        })}
      </div>
      {dateFields.map((id) => {
        const field = fields[id];
        return (
          <fieldset key={id} hidden={active !== id} disabled={busy} className="min-w-0 border-0 p-0 [&_[role=gridcell]]:min-h-7">
            <div className="grid min-w-0 gap-x-2 gap-y-3 border-t border-neutral-200 pt-2 sm:grid-cols-2 dark:border-neutral-700">
              <GanttDateShortcuts min={field.min} max={field.max} canClear={id === "end" && Boolean(field.value)} onSelect={field.change} />
              <div className="min-w-0 sm:pl-2">
                <Calendar
                  key={[field.min?.slice(0, 7), field.value.slice(0, 7)].join(":")}
                  label={field.label}
                  value={field.value}
                  min={field.min}
                  max={field.max}
                  warningBefore={warningBefore}
                  optional={id === "end"}
                  showOptionalActions={false}
                  onChange={field.change}
                  close={() => onPicked(id)}
                />
              </div>
            </div>
          </fieldset>
        );
      })}
    </>
  );
}
