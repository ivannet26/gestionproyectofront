import Skeleton from "../../../shared/components/Skeleton/Skeleton";
import Panel from "../../../shared/components/Panel/Panel";
import Avatar from "../../../shared/components/Avatar/Avatar";
import AtIcon from "../../../shared/icons/AtIcon";
import HashIcon from "../../../shared/icons/HashIcon";
import BuildingIcon from "../../../shared/icons/BuildingIcon";
import { useWorkerDetail } from "../useWorkerDetail";

export default function WorkerPanel({
  workerId,
  onClose,
}: {
  workerId: number;
  onClose: () => void;
}) {
  const { worker, areaName, isLoading } = useWorkerDetail(workerId);
  const name = worker ? `${worker.first_names} ${worker.last_names}` : "";

  return (
    <Panel onClose={onClose}>
      {!worker ? (
        <div className="flex flex-col gap-4 px-5 py-5" aria-busy={isLoading}>
          {isLoading ? (
            <>
              <Skeleton className="h-7 w-[70%]" />
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-14 w-full rounded-lg" />
            </>
          ) : (
            <p className="m-0 text-xs text-neutral-500 dark:text-neutral-400">
              No se pudo cargar el trabajador.
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-5 px-5 py-5">
          <div className="flex items-center gap-3">
            <Avatar name={name} size="lg" />
            <div className="min-w-0">
              <p className="m-0 truncate text-lg font-medium text-neutral-800 dark:text-neutral-100">
                {name}
              </p>
              <p className="m-0 mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Trabajador #{worker.id}
              </p>
            </div>
          </div>

          <div className="divide-y divide-neutral-100 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
            <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
              <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <AtIcon className="size-4 shrink-0" fill={false} />
                Correo
              </span>
              <span className="truncate px-2 text-xs text-neutral-700 dark:text-neutral-200">
                {worker.email}
              </span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
              <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <HashIcon className="size-4 shrink-0" fill={false} />
                Código
              </span>
              <span className="px-2 text-xs text-neutral-700 dark:text-neutral-200">
                {worker.code}
              </span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
              <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <BuildingIcon className="size-4 shrink-0" fill={false} />
                Área
              </span>
              <span className="px-2 text-xs text-neutral-700 dark:text-neutral-200">
                {areaName}
              </span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Estado
              </span>
              <span
                className={`px-2 text-xs ${worker.active ? "text-emerald-600 dark:text-emerald-400" : "text-neutral-500 dark:text-neutral-400"}`}
              >
                {worker.active ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
