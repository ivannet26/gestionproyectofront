import PriorityBadge from "../../../../../shared/components/PriorityBadge/PriorityBadge";
import type { ProjectCatalogs } from "../../../types";

type Props = {
  catalogs: ProjectCatalogs;
  value: number | null;
  onChange: (value: number | null) => void;
};

export default function PriorityPopup({ catalogs, value, onChange }: Props) {
  return (
    <div className="popup shadow-main w-50 flex flex-col gap-1">
      {[{ code: null, name: "Sin prioridad" }, ...catalogs.priorities].map(
        (item) => {
          const selected = value === item.code;
          return (
            <button
              key={String(item.code)}
              type="button"
              onClick={() => onChange(item.code)}
              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 
                ${selected ? "bg-neutral-100 dark:bg-neutral-800" : ""}`}
            >
              <PriorityBadge priority={item.code} label={item.name} />
            </button>
          );
        },
      )}
    </div>
  );
}
