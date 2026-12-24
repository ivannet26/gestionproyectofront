import FlagIcon from "../../../../../shared/icons/FlagIcon";
import { getPriority } from "../../../../../shared/components/PriorityBadge/priorityMeta";

type PriorityOption = { code: number; name: string };

export default function PriorityOptions({
  priorities,
  value,
  onChange,
}: {
  priorities: PriorityOption[];
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <div className="flex w-full flex-col gap-0.5">
      {[{ code: null, name: "Sin prioridad" }, ...priorities].map((item) => {
        const isSelected = value === item.code;
        return (
          <button
            key={String(item.code)}
            type="button"
            onClick={() => onChange(item.code)}
            className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800 ${isSelected ? "bg-neutral-100 dark:bg-neutral-800" : ""}`}
          >
            <FlagIcon
              className={`size-4 shrink-0 ${getPriority(item.code).textClass}`}
              fill={item.code !== null}
            />
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
          </button>
        );
      })}
    </div>
  );
}
