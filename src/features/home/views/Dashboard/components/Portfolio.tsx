import { Link } from "react-router";
import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import { projectPath } from "../../../../../routes";
import { count, percent, stateNames } from "../utils/format";
import Panel from "./Panel";

const tones: Record<string, string> = {
  EN_CURSO: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  COMPLETADO: "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
  INCONCLUSO:
    "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  PENDIENTE:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};
const neutral =
  "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300";

export default function Portfolio({
  projects,
}: Pick<DashboardStatistics, "projects">) {
  return (
    <Panel
      title="Seguimiento de proyectos"
      className="@3xl:col-span-7 @min-[90rem]:col-span-4"
      action={
        <span className="text-xs text-neutral-600 dark:text-neutral-400">
          {count.format(projects.length)} en cartera
        </span>
      }
    >
      {projects.length ? (
        <div className="max-h-72 overflow-auto">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="sticky top-0 bg-white text-xs text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
              <tr>
                <th className="pb-2">Proyecto</th>
                <th className="w-24 pb-2 @md:w-28">Situación</th>
                <th className="w-16 pb-2 text-right @md:w-24">Avance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {projects.map((p) => (
                <tr key={p.id}>
                  <td className="break-words py-2 pr-3">
                    <Link
                      to={projectPath(p.id) + "?vista=overview"}
                      className="font-medium hover:underline"
                    >
                      {p.name}
                    </Link>
                    <span className="block text-xs text-neutral-600 dark:text-neutral-400">
                      {count.format(p.task_count)}{" "}
                      {p.task_count === 1 ? "tarea" : "tareas"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-xs ${tones[p.state_code] ?? neutral}`}
                    >
                      {stateNames[p.state_code] ?? p.state_code}
                    </span>
                  </td>
                  <td className="text-right text-xs ">
                    {percent(p.progress_percent)}
                    {p.progress_percent !== null && (
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                        <div
                          className="h-full rounded-full bg-(--accent-btn)"
                          style={{ width: p.progress_percent + "%" }}
                        />
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Sin proyectos para estos filtros.
        </p>
      )}
    </Panel>
  );
}
