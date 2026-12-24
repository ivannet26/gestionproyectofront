import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { count, percent } from "../utils/format";
import Panel from "./Panel";

const colors: Record<string, string> = {
  EN_CURSO: "bg-blue-500",
  COMPLETADA: "bg-teal-500",
  PENDIENTE: "bg-slate-400",
  CANCELADA: "bg-stone-500",
  BLOQUEADA: "bg-rose-500",
  EN_REVISION: "bg-violet-500",
  OBSERVADA: "bg-amber-500",
};
const custom = [
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-orange-500",
  "bg-fuchsia-500",
];

export default function StateDistribution({
  states,
}: Pick<DashboardStatistics, "states">) {
  const sorted = [...states].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
  const total = sorted.reduce((n, state) => n + state.count, 0);
  const rows = sorted.map((s) => ({
    ...s,
    share: total ? (100 * s.count) / total : 0,
    color:
      colors[s.code] ??
      custom[
        [...s.code].reduce((n, c) => n + c.charCodeAt(0), 0) % custom.length
      ],
  }));
  return (
    <Panel
      title="Distribución por estado"
      className="@3xl:col-span-5 @min-[90rem]:col-span-3"
    >
      {total ? (
        <>
          <p className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold ">
              {count.format(total)}
            </span>
            <span className="text-sm text-neutral-600 dark:text-neutral-400">
              tareas y subtareas
            </span>
          </p>
          <div
            className="my-4 flex h-3 gap-px overflow-hidden rounded-full"
            aria-hidden="true"
          >
            {rows.map((s) => (
              <div
                key={s.code + s.name}
                className={s.color}
                style={{ flexGrow: s.count }}
              />
            ))}
          </div>
          <ul className="max-h-48 space-y-1.5 overflow-auto text-sm">
            {rows.map((s) => (
              <li key={s.code + s.name} className="flex items-baseline gap-2">
                <span
                  className={`size-2 shrink-0 self-center rounded-sm ${s.color}`}
                />
                <span className="min-w-0 flex-1 break-words">{s.name}</span>
                <span className="">{count.format(s.count)}</span>
                <span className="w-14 text-right text-xs  text-neutral-600 dark:text-neutral-400">
                  {percent(s.share)}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Sin tareas en la selección.
        </p>
      )}
    </Panel>
  );
}
