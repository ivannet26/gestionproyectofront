import { useState } from "react";
import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { count } from "../utils/format";
import Panel from "./Panel";

export default function Workload({
  workload,
}: Pick<DashboardStatistics, "workload">) {
  const [group, setGroup] = useState<"areas" | "responsibles">("areas");
  const rows = workload[group];
  const max = rows.reduce((n, row) => Math.max(n, row.count), 1);
  return (
    <Panel
      title="Carga de trabajo"
      className="@3xl:col-span-5 @min-[90rem]:col-span-4"
    >
      <div className="mb-3 inline-flex rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800">
        {(
          [
            ["areas", "Por área"],
            ["responsibles", "Por responsable"],
          ] as const
        ).map(([key, label]) => (
          <button
            type="button"
            key={key}
            aria-pressed={key === group}
            onClick={() => setGroup(key)}
            className="rounded px-2.5 py-1.5 text-xs hover:underline aria-pressed:bg-white aria-pressed:font-semibold dark:aria-pressed:bg-neutral-700"
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mb-3 text-xs text-neutral-600 dark:text-neutral-400">
        {group === "areas"
          ? "Tareas pendientes por área del proyecto"
          : "Tareas pendientes por persona asignada"}
      </p>
      {rows.length ? (
        <ul className="max-h-52 space-y-3 overflow-auto">
          {rows.map((r) => (
            <li key={r.id}>
              <div className="mb-1 flex justify-between gap-2 text-sm">
                <span className="min-w-0 break-words">{r.name}</span>
                <span className="tabular-nums">{count.format(r.count)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800">
                <div
                  className="h-full rounded-full bg-(--accent-btn)"
                  style={{ width: (100 * r.count) / max + "%" }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm">Sin carga pendiente en esta agrupación.</p>
      )}
    </Panel>
  );
}
