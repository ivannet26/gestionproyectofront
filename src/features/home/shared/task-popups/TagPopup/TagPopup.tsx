import XIcon from "../../../../../shared/icons/actions/XIcon";
import { tagColor } from "../../../../../utils/tagColor";
import type { Label, Specialty } from "../../../types";

type Props = {
  labels: Label[];
  specialties?: Specialty[];
  onChange: (labels: Label[]) => void;
};

export default function TagPopup({
  labels,
  specialties = [],
  onChange,
}: Props) {
  const selectedIds = new Set(labels.map((label) => label.specialty_id));
  const available = specialties.filter((item) => !selectedIds.has(item.id));

  function remove(label: Label) {
    onChange(labels.filter((item) => item !== label));
  }

  function add(item: Specialty) {
    onChange([
      ...labels,
      { name: item.name, kind: "specialty" as const, specialty_id: item.id },
    ]);
  }

  return (
    <div className="popup shadow-main flex w-60 flex-col overflow-hidden">
      <div className="-m-2! flex min-h-10 flex-wrap items-center gap-2 bg-neutral-100 p-3 dark:bg-neutral-800/50">
        {labels.length > 0 ? (
          labels.map((label) => (
            <button
              key={label.specialty_id ?? label.name}
              type="button"
              onClick={() => remove(label)}
              className={`inline-flex max-w-36 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-left text-xs font-medium lowercase ${tagColor(label.name)}`}
            >
              <span className="min-w-0 truncate">{label.name}</span>
              <XIcon className="size-3 shrink-0" />
            </button>
          ))
        ) : (
          <span className="text-xs text-neutral-400 dark:text-neutral-500 ml-1">
            Sin etiquetas
          </span>
        )}
      </div>

      <div className="flex max-h-40 flex-col gap-2 pt-5">
        <p className="m-0 shrink-0 text-xs text-neutral-500 dark:text-neutral-400 ml-2">
          Seleccione una opción
        </p>
        <div className="flex min-h-0 flex-col gap-1 overflow-y-auto scrollbar-none">
          {available.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => add(item)}
              className="flex w-full cursor-pointer items-center rounded-lg px-2 py-1 text-left  hover:bg-neutral-100 dark:hover:bg-neutral-800 "
            >
              <span
                className={`max-w-full truncate rounded-full px-2 py-1 text-xs lowercase ${tagColor(item.name)}`}
              >
                {item.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
