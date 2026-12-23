import { createPortal } from "react-dom";
import type { PublicationCreateData } from "../../../../core/interfaces/publication.interface";
import Input from "../../../../shared/components/Input/Input";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import SearchIcon from "../../../../shared/icons/actions/SearchIcon";
import TaskForm from "../../../home/shared/task-form/TaskForm";
import AreaProjectsModals from "../../../organization/AreaProjects/AreaProjectsModals";
import PublicationForm from "../../../publications/components/PublicationForm";
import TeamForm from "../../../organization/teams/TeamForm/TeamForm";
import { useSidebarCreate } from "./useSidebarCreate";

export default function SidebarCreateMenu({
  canManage,
}: {
  canManage: boolean;
}) {
  const {
    open,
    toggle,
    close,
    search,
    setSearch,
    triggerRef,
    menuRef,
    items,
    modal,
    closeModal,
    activeProject,
    project,
    catalogs,
    publicationOptions,
    areas,
    homeActions,
    saveArea,
    saveSpecialty,
    saveTeam,
    submitting,
  } = useSidebarCreate(canManage);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        className="rounded-full bg-neutral-200 p-1 text-neutral-800 hover:bg-neutral-300 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
      >
        <PlusIcon className="size-4.5 shrink-0" />
      </button>

      {open &&
        createPortal(
          <div ref={menuRef} className="popup fixed w-72">
            <div className="relative mb-2">
              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                <SearchIcon className="size-3.5 text-neutral-400 dark:text-neutral-500" />
              </div>
              <Input
                autoFocus
                inputSize="sm"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar acción..."
                className="w-full pl-8 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1 pt-2">
              {items.length > 0 && (
                <span className="px-2 text-xs font-medium text-neutral-400 dark:text-neutral-500">
                  Crear
                </span>
              )}

              {items.map(
                ({ id, label, Icon, disabled, onSelect, shortcut }) => {
                  const cleanLabel = label.replace(/^crear\s+/i, "");
                  const displayLabel =
                    cleanLabel.charAt(0).toUpperCase() + cleanLabel.slice(1);

                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        close();
                        onSelect();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm text-neutral-700 hover:bg-neutral-100 
                    disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      <Icon
                        className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400"
                        fill={false}
                      />
                      <span className="min-w-0 flex-1">{displayLabel}</span>
                      {shortcut && (
                        <span className="shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                          {shortcut}
                        </span>
                      )}
                    </button>
                  );
                },
              )}

              {items.length === 0 && (
                <p className="px-2.5 py-3 text-center text-xs text-neutral-500 dark:text-neutral-400">
                  Sin resultados
                </p>
              )}
            </div>
          </div>,
          document.body,
        )}

      {modal === "task" && activeProject && project && (
        <TaskForm
          project={project}
          catalogs={catalogs}
          onSubmit={async (data) => {
            await homeActions.createTask(data);
          }}
          onConfigured={() => {}}
          onClose={closeModal}
        />
      )}

      {modal === "publication" && activeProject && publicationOptions && (
        <PublicationForm
          options={publicationOptions}
          defaultProjectId={activeProject.id}
          onClose={closeModal}
          onSubmit={async (data) => {
            await homeActions.createPublication(data as PublicationCreateData);
          }}
        />
      )}

      {modal === "team" && (
        <TeamForm
          title="Nuevo equipo"
          submitLabel="Crear"
          initialData={{ area: "", name: "", active: false }}
          areas={areas}
          submitting={submitting}
          onClose={closeModal}
          onSubmit={saveTeam}
        />
      )}

      <AreaProjectsModals
        areaModal={modal === "area" ? { mode: "create" } : null}
        onCloseArea={closeModal}
        onSaveArea={saveArea}
        specialtyModal={modal === "specialty"}
        onCloseSpecialty={closeModal}
        onSaveSpecialty={saveSpecialty}
        projectModal={modal === "project" ? { mode: "create" } : null}
        onCloseProject={closeModal}
        submitting={submitting}
      />
    </>
  );
}
