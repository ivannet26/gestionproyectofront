import { useState } from "react";
import TaskStateBadge from "../../../../../shared/components/TaskStateBadge/TaskStateBadge";
import Input from "../../../../../shared/components/Input/Input";

export type StateOption = {
  key: string;
  name: string;
  icon?: string | null;
  color?: string | null;
  category?: string | null;
};

type Props = {
  options: StateOption[];
  selectedKey: string;
  onSelect: (option: StateOption) => void;
};

const groups = [
  { categoryKeys: ["NO_INICIADO", "not_started"], label: "No iniciado" },
  { categoryKeys: ["ACTIVO", "active"], label: "Activo" },
  { categoryKeys: ["done"], label: "Completado" },
  { categoryKeys: ["CERRADO", "closed"], label: "Cerrado" },
];

function groupLabel(category?: string | null) {
  return (
    groups.find((group) => group.categoryKeys.includes(category ?? ""))
      ?.label ?? "Otros"
  );
}

export default function StatePopup({ options, selectedKey, onSelect }: Props) {
  const [search, setSearch] = useState("");
  const term = search.trim().toLocaleLowerCase("es");
  const filtered = options.filter((option) =>
    option.name.toLocaleLowerCase("es").includes(term),
  );

  const orderedGroups = groups
    .map((group) => ({
      label: group.label,
      items: filtered.filter(
        (option) => groupLabel(option.category) === group.label,
      ),
    }))
    .filter((group) => group.items.length > 0);

  const others = filtered.filter(
    (option) => groupLabel(option.category) === "Otros",
  );
  if (others.length > 0) orderedGroups.push({ label: "Otros", items: others });

  return (
    <div className="popup shadow-main w-60 flex flex-col">
      <div className="flex w-full flex-col gap-2">
        <Input
          type="search"
          placeholder="Buscar estado"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="flex max-h-56 flex-col gap-2 overflow-y-auto">
          {orderedGroups.map((group) => (
            <div key={group.label} className="flex w-full flex-col gap-1">
              <p className="px-2 text-xs text-neutral-500 dark:text-neutral-400">
                {group.label}
              </p>
              {group.items.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => onSelect(option)}
                  className={`badge w-full min-w-0 justify-start ${option.key === selectedKey ? "badge-selected" : ""}`}
                >
                  <TaskStateBadge
                    name={option.name}
                    icon={option.icon}
                    color={option.color}
                    variant="transparent"
                  />
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
