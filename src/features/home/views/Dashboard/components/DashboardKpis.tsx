import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { getIcon } from "../../../../../shared/icons/icon-catalog";
import { count, percent } from "../utils/format";

export default function DashboardKpis({
  kpis,
}: {
  kpis: DashboardStatistics["kpis"];
}) {
  const items = [
    {
      label: "Proyectos activos",
      value: count.format(kpis.active_projects),
      icon: "folder",
      color: "text-blue-700 dark:text-blue-300",
      detail: "En curso",
    },
    {
      label: "Avance global",
      value: percent(kpis.progress_percent),
      icon: "activity",
      color: "text-emerald-700 dark:text-emerald-300",
      detail: `Sobre ${count.format(kpis.progress_task_count)} tareas`,
    },
    {
      label: "Tareas pendientes",
      value: count.format(kpis.pending_tasks),
      icon: "stack",
      color: "text-indigo-700 dark:text-indigo-300",
      detail: "Trabajo abierto",
    },
    {
      label: "Tareas vencidas",
      value: count.format(kpis.overdue_tasks),
      icon: "calendar",
      color: "text-amber-700 dark:text-amber-300",
      detail: "Fuera de plazo",
    },
    {
      label: "Tareas bloqueadas",
      value: count.format(kpis.blocked_tasks),
      icon: "alert-circle",
      color: "text-rose-700 dark:text-rose-300",
      detail: "Por estado actual",
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-neutral-200 bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800 @2xl:grid-cols-5">
      {items.map(({ label, value, icon, color, detail }) => {
        const Icon = getIcon(icon);
        return (
          <div
            key={label}
            className="min-w-0 bg-white px-4 py-3 last:col-span-full dark:bg-neutral-900 @2xl:last:col-span-1"
          >
            <dt className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
              <span className={color}>
                <Icon className="size-4 shrink-0" />
              </span>
              {label}
            </dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight  @3xl:text-3xl">
              {value}
            </dd>
            <dd className="text-xs text-neutral-600 dark:text-neutral-400">
              {detail}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
