import Avatar from "../../../../../shared/components/Avatar/Avatar";
import InfoIcon from "../../../../../shared/icons/feedback/InfoIcon";
import type { ProjectPerson } from "../../../../../core/interfaces/projectOverview.interface";

interface Props {
  people?: ProjectPerson[];
}

export default function ProjectTeamTable({ people }: Props) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-sm font-medium text-neutral-800 dark:text-neutral-100">
          Rendimiento del equipo
        </h2>
        <span
          title="Distribución de tareas asignadas, completadas y tasa de completitud por persona"
          className="inline-flex text-neutral-400 dark:text-neutral-500"
        >
          <InfoIcon className="size-4" />
        </span>
      </div>

      {people && people.length > 0 ? (
        <div className="max-h-120 min-h-60 w-full overflow-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                <th scope="col" className="px-3 py-2 text-left">
                  Responsable
                </th>
                <th scope="col" className="px-3 py-2 text-center">
                  Tareas asignadas
                </th>
                <th scope="col" className="px-3 py-2 text-center">
                  Completadas
                </th>
                <th scope="col" className="px-3 py-2 text-center">
                  Pendientes
                </th>
                <th scope="col" className="px-3 py-2 text-center">
                  Tasa de completitud
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {people.map((person) => {
                const rate = Math.max(
                  0,
                  Math.min(100, Math.round(person.completion_rate)),
                );
                return (
                  <tr
                    key={person.name}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                  >
                    <td className="px-3 py-2 text-left">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={person.name}
                          size="sm"
                          className="rounded-full"
                        />
                        <span className="truncate font-medium text-neutral-800 dark:text-neutral-100">
                          {person.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center tabular-nums text-neutral-600 dark:text-neutral-300">
                      {person.total}
                    </td>
                    <td className="px-3 py-2 text-center tabular-nums text-neutral-600 dark:text-neutral-300">
                      {person.completed}
                    </td>
                    <td className="px-3 py-2 text-center tabular-nums text-neutral-500 dark:text-neutral-400">
                      {person.pending}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <div className="flex items-center justify-center gap-2.5">
                        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                          <div
                            className="h-full rounded-full bg-[var(--accent-btn)]"
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                        <span className="w-10 text-left tabular-nums text-neutral-500 dark:text-neutral-400">
                          {person.completed}/{person.total}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="flex min-h-60 items-center justify-center text-xs text-neutral-500 dark:text-neutral-400">
          No hay personas asignadas registradas en este proyecto.
        </p>
      )}
    </div>
  );
}
