import Skeleton from "../../../shared/components/Skeleton/Skeleton";
import Panel from "../../../shared/components/Panel/Panel";
import Avatar from "../../../shared/components/Avatar/Avatar";
import BuildingIcon from "../../../shared/icons/BuildingIcon";
import UserIcon from "../../../shared/icons/user/UserIcon";
import { useTeamDetail } from "../../organization/teams/useTeamDetail";

export default function TeamPanel({
  teamId,
  onClose,
}: {
  teamId: number;
  onClose: () => void;
}) {
  const { team, members, isLoading } = useTeamDetail(teamId);

  return (
    <Panel onClose={onClose}>
      {!team ? (
        <div className="flex flex-col gap-4 px-5 py-5" aria-busy={isLoading}>
          {isLoading ? (
            <>
              <Skeleton className="h-7 w-[70%]" />
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-14 w-full rounded-lg" />
            </>
          ) : (
            <p className="m-0 text-xs text-neutral-500 dark:text-neutral-400">
              No se pudo cargar el equipo.
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-5 px-5 py-5">
          <div className="flex items-center gap-3">
            <Avatar name={team.name} size="lg" className="rounded-lg" />
            <div className="min-w-0">
              <p className="m-0 truncate text-lg font-medium text-neutral-800 dark:text-neutral-100">
                {team.name}
              </p>
              <p className="m-0 mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Equipo #{team.id}
              </p>
            </div>
          </div>

          <div className="divide-y divide-neutral-100 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
            <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
              <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <BuildingIcon className="size-4 shrink-0" fill={false} />
                Área
              </span>
              <span className="px-2 text-xs text-neutral-700 dark:text-neutral-200">
                {team.area_name}
              </span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
              <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <UserIcon className="size-4 shrink-0" fill={false} />
                Integrantes
              </span>
              <span className="px-2 text-xs text-neutral-700 dark:text-neutral-200">
                {team.active_members} activos
              </span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Estado
              </span>
              <span
                className={`px-2 text-xs ${team.active ? "text-emerald-600 dark:text-emerald-400" : "text-neutral-500 dark:text-neutral-400"}`}
              >
                {team.active ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs text-neutral-500 dark:text-neutral-400">
              Integrantes ({members.length})
            </span>
            {members.length === 0 ? (
              <p className="m-0 text-xs text-neutral-500 dark:text-neutral-400">
                Este equipo no tiene integrantes.
              </p>
            ) : (
              <div className="flex flex-col">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 border-b border-neutral-200 py-2 text-xs last:border-b-0 dark:border-neutral-800"
                  >
                    <span className="truncate text-neutral-700 dark:text-neutral-200">
                      {member.worker_name}
                    </span>
                    <span
                      className={
                        member.left_date
                          ? "text-neutral-500 dark:text-neutral-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }
                    >
                      {member.left_date ? "Inactivo" : "Activo"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Panel>
  );
}
