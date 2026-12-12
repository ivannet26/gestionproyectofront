import { useEffect, useRef, useState } from "react";
import Input from "../../../../shared/components/Input/Input";
import Button from "../../../../shared/components/Button/Button";
import Select from "../../../../shared/components/Select/Select";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import XIcon from "../../../../shared/icons/actions/XIcon";
import { ChevronIcon } from "../../../../shared/icons/nav/ChevronIcon";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import TeamsIcon from "../../../../shared/icons/user/TeamsIcon";
import { useShareProjectModal } from "./useShareProjectModal";
import type { Project } from "../../../../core/interfaces/task.interface";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import UserCogIcon from "../../../../shared/icons/user/UserCogIcon";

export interface ShareProjectModalProps {
  project: Project;
  onClose: () => void;
  onAddParticipants: (payload: {
    participant_source: "workers" | "teams";
    worker_ids?: number[];
    team_ids?: number[];
  }) => Promise<boolean>;
}

export default function ShareProjectModal({
  project,
  onClose,
  onAddParticipants,
}: ShareProjectModalProps) {
  const {
    search,
    setSearch,
    handleSearchSubmit,
    workersList,
    teamsList,
    contribution,
    handleAddWorker,
    handleAddTeam,
    addingKey,
  } = useShareProjectModal({ project, onAddParticipants });
  const [openWorkers, setOpenWorkers] = useState(false);
  const [openTeams, setOpenTeams] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const canEdit =
    project.worker_create && project.worker_state && project.worker_edit;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <div className="bg-modal">
      <dialog
        ref={dialog}
        className="m-auto max-h-dvh w-lg overflow-y-auto overscroll-contain rounded-xl bg-white p-0 text-neutral-700  dark:bg-neutral-950 dark:text-neutral-100"
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
      >
        <div className="p-4 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <h2 className="mb-1 text-base font-medium text-neutral-800 dark:text-neutral-100">
                Compartir este proyecto
              </h2>
              <p className="m-0 flex items-center gap-1 text-sm text-neutral-500 dark:text-neutral-400">
                Comparte
                <span className="flex items-center gap-1 text-neutral-800 dark:text-neutral-100">
                  <ListIcon className="size-4" />
                  {project.name}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            >
              <XIcon className="size-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2"
            >
              <div className="min-w-0 flex-1">
                <Input
                  inputSize="sm"
                  placeholder="Buscar colaboradores o equipos..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Button type="submit" size="sm">
                Buscar
              </Button>
            </form>

            {project.permissions.manage && (
              <div className="flex items-center justify-between gap-3 pt-2 pb-1">
                <span className="flex min-w-0 items-center gap-2 text-sm text-neutral-700 dark:text-neutral-200">
                  <UserCogIcon className="size-4" />
                  <span>Permisos predeterminados</span>
                </span>
                <div className="w-25 shrink-0">
                  <Select
                    inputSize="xs"
                    value={canEdit ? "edit" : "readonly"}
                    disabled={contribution.isPending}
                    onChange={(e) =>
                      contribution.mutate(e.target.value === "edit")
                    }
                  >
                    <option value="edit">Edición total</option>
                    <option value="readonly">Solo lectura</option>
                  </Select>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <p className="m-0 text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
              Compartir con
            </p>
            <div className="space-y-1">
              <div className="rounded-md">
                <button
                  type="button"
                  onClick={() => setOpenWorkers((value) => !value)}
                  className="flex w-full items-center justify-between gap-3 rounded-md p-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800"
                >
                  <span className="flex items-center gap-2">
                    <ChevronIcon
                      fill
                      className={`size-3 text-neutral-500 dark:text-neutral-400${openWorkers ? " rotate-90" : ""}`}
                    />
                    <UserIcon className="size-4" />
                    Trabajadores
                  </span>
                  <span className="flex -space-x-1.5">
                    {workersList.slice(0, 4).map((worker) => (
                      <Avatar
                        key={worker.id}
                        name={worker.name}
                        size="xs"
                        className="rounded-full ring-1 ring-white dark:ring-neutral-900"
                      />
                    ))}
                  </span>
                </button>
                {openWorkers && (
                  <div className="px-3 py-1 space-y-1">
                    {workersList.map((worker) => (
                      <div
                        key={worker.id}
                        className="flex items-center justify-between gap-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar
                            name={worker.name}
                            size="md"
                            className="rounded-full"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="m-0 truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">
                              {worker.name}
                            </p>
                            <p className="m-0 truncate text-xs text-neutral-500 dark:text-neutral-400">
                              {worker.subtitle}
                            </p>
                          </div>
                        </div>
                        {worker.isAdded ? (
                          <span className="text-xs text-neutral-500 dark:text-neutral-400">
                            Añadido
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={addingKey === `worker-${worker.id}`}
                            onClick={() => void handleAddWorker(worker.id)}
                          >
                            {addingKey === `worker-${worker.id}`
                              ? "Añadiendo…"
                              : "Añadir"}
                          </Button>
                        )}
                      </div>
                    ))}
                    {workersList.length === 0 && (
                      <p className="m-0 py-2 text-xs text-neutral-500 dark:text-neutral-400">
                        No hay colaboradores para mostrar.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="rounded-md">
                <button
                  type="button"
                  onClick={() => setOpenTeams((value) => !value)}
                  className="flex w-full items-center justify-between gap-3 rounded-md p-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800"
                >
                  <span className="flex items-center gap-2">
                    <ChevronIcon
                      fill
                      className={`size-3 text-neutral-500 dark:text-neutral-400${openTeams ? " rotate-90" : ""}`}
                    />
                    <TeamsIcon className="size-4" />
                    Equipos del Área
                  </span>
                  <span className="flex -space-x-1.5">
                    {teamsList.slice(0, 4).map((team) => (
                      <span
                        key={team.id}
                        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-[10px] font-medium text-neutral-700 ring-1 ring-white dark:bg-neutral-700 dark:text-neutral-100 dark:ring-neutral-900"
                      >
                        {team.name.trim().charAt(0).toUpperCase() || "E"}
                      </span>
                    ))}
                  </span>
                </button>
                {openTeams && (
                  <div className="px-3 py-1 space-y-1">
                    {teamsList.map((team) => (
                      <div
                        key={team.id}
                        className="flex items-center justify-between gap-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100">
                            {team.name.trim().charAt(0).toUpperCase() || "E"}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="m-0 truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">
                              {team.name}
                            </p>
                            <p className="m-0 truncate text-xs text-neutral-500 dark:text-neutral-400">
                              {team.memberCount} integrantes disponibles
                            </p>
                          </div>
                        </div>
                        {team.isAdded ? (
                          <span className="text-xs text-neutral-500 dark:text-neutral-400">
                            Añadido
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={addingKey === `team-${team.id}`}
                            onClick={() => void handleAddTeam(team.id)}
                          >
                            {addingKey === `team-${team.id}`
                              ? "Añadiendo…"
                              : "Añadir"}
                          </Button>
                        )}
                      </div>
                    ))}
                    {teamsList.length === 0 && (
                      <p className="m-0 py-2 text-sm text-neutral-500 dark:text-neutral-400">
                        No hay equipos para mostrar.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
