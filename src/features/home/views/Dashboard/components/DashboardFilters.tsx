import { useId } from "react";
import type { useDashboard } from "../hooks/useDashboard";

type Options = { id: number; name: string }[];

function Filter({
  label,
  value,
  all,
  options,
  change,
}: {
  label: string;
  value?: number;
  all?: string;
  options: Options;
  change: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-400">
      <label htmlFor={id}>{label}</label>
      <select
        className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
        id={id}
        value={value ?? ""}
        onChange={(e) => change(e.target.value)}
      >
        {all && <option value="">{all}</option>}
        {value && !options.some((opt) => opt.id === value) && (
          <option value={value}>Selección {value}</option>
        )}
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function DashboardFilters({
  model,
}: {
  model: ReturnType<typeof useDashboard>;
}) {
  const { filters, days, change, areas, projects, workers } = model;
  return (
    <div className="grid grid-cols-2 gap-2 @xl:grid-cols-4 @3xl:max-w-4xl">
      <Filter
        label="Periodo de actividad"
        value={days}
        options={[7, 30, 90, 365].map((id) => ({
          id,
          name: `Últimos ${id} días`,
        }))}
        change={(v) => change("dias", v)}
      />
      <Filter
        label="Área"
        value={filters.area_id}
        all="Todas las áreas"
        options={areas}
        change={(v) => change("area_id", v)}
      />
      <Filter
        label="Proyecto"
        value={filters.project_id}
        all="Todos"
        options={projects}
        change={(v) => change("project_id", v)}
      />
      <Filter
        label="Responsable"
        value={filters.responsible_id}
        all="Todos"
        options={workers}
        change={(v) => change("responsible_id", v)}
      />
    </div>
  );
}
