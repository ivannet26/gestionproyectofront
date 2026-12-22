import DatePicker from "../../shared/DatePicker";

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
              <span
                className={
                  selected
                    ? "font-medium text-neutral-800 dark:text-neutral-100"
                    : "text-neutral-500 dark:text-neutral-400"
                }
              >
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
                className="min-w-0 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-800 focus-visible:outline-2 focus-visible:outline-neutral-400 data-[active]:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:scheme-dark dark:focus-visible:outline-neutral-500 dark:data-[active]:border-neutral-500"
              />
            </label>
          );
        })}
      </div>
      {dateFields.map((id) => {
        const field = fields[id];
        return (
          <fieldset
            key={id}
            hidden={active !== id}
            disabled={busy}
            className="min-w-0 border-0 p-0"
          >
            <div className="border-t border-neutral-200 pt-3 dark:border-neutral-700">
              <DatePicker
                key={[field.min?.slice(0, 7), field.value.slice(0, 7)].join(
                  ":",
                )}
                title={field.label}
                value={field.value}
                minDate={field.min}
                maxDate={field.max}
                warnBefore={warningBefore}
                allowClear={id === "end"}
                closeOnSelect={false}
                onChange={(value) => {
                  field.change(value);
                  if (value) onPicked(id);
                }}
              />
            </div>
          </fieldset>
        );
      })}
    </>
  );
}
