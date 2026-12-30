import TaskForm from "../../../home/shared/TaskForm/TaskForm";
import NavLinks from "../NavLinks/NavLinks";
import NavGroup from "../NavGroup/NavGroup";
import ProjectsByArea from "../../Sidebar/ProjectsByArea/ProjectsByArea";
import { useHomeNav } from "./useHomeNav";
import { useProject } from "../../../home/hooks/useProject";
import { useProjectCatalogs } from "../../../home/hooks/useProjectCatalogs";
import { homeDashboard, type SubRoute } from "../../../../routes";
import EditIcon from "../../../../shared/icons/actions/EditIcon";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import FormArea from "../../../organization/components/FormArea/FormArea";
import { useAreaProjectsPage } from "../../../organization/AreaProjects/useAreaProjectsPage";
import { useAuth } from "../../../../hooks/useAuth";

interface HomeNavProps {
  items: SubRoute[];
  pathname: string;
}

export default function HomeNav({ items, pathname }: HomeNavProps) {
  const { activeProject, actions } = useHomeNav(pathname);
  const { project } = useProject(activeProject?.id ?? 0);
  const { catalogs } = useProjectCatalogs();
  const { user } = useAuth();
  const { areaModal, setAreaModal, saveArea, submitting } =
    useAreaProjectsPage();
  const canManage = user?.permissions.manage_accounts ?? false;

  return (
    <>
      <div className="mb-1 flex flex-col gap-1">
        {canManage && user?.role === "ADMINISTRADOR" && (
          <NavLinks items={[homeDashboard]} pathname={pathname} />
        )}
        <button
          type="button"
          disabled={!activeProject?.permissions.create_tasks}
          onClick={() => actions.setTaskOpen(true)}
          className="badge w-full disabled:cursor-not-allowed"
        >
          <EditIcon className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-left">Nueva tarea</span>
        </button>
      </div>

      <NavLinks items={items} pathname={pathname} />

      <NavGroup
        title="Proyectos por Área"
        defaultOpen
        action={
          canManage && (
            <button
              type="button"
              onClick={() => setAreaModal({ mode: "create" })}
              className="nav-action hidden group-hover:block shrink-0 rounded-lg p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700"
            >
              <PlusIcon className="size-3.5" />
            </button>
          )
        }
      >
        <ProjectsByArea currentPath={pathname} />
      </NavGroup>

      {areaModal && (
        <FormArea
          title="Nueva área"
          submitLabel="Crear área"
          initialData={{ name: "", active: true }}
          submitting={submitting}
          onClose={() => setAreaModal(null)}
          onSubmit={saveArea}
        />
      )}

      {actions.isTaskOpen && activeProject && project && (
        <TaskForm
          project={project}
          catalogs={catalogs}
          onSubmit={async (data) => {
            await actions.createTask(data);
          }}
          onConfigured={() => {}}
          onClose={() => actions.setTaskOpen(false)}
        />
      )}
    </>
  );
}
