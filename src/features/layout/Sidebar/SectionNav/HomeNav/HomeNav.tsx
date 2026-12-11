import TaskForm from "../../../../home/shared/task-form/TaskForm";
import PublicationForm from "../../../../publications/components/PublicationForm";
import PublicationIcon from "../../../../../shared/icons/PublicationIcon";
import NavLinks from "../NavLinks/NavLinks";
import NavGroup from "../NavGroup/NavGroup";
import ProjectsByArea from "../../ProjectsByArea/ProjectsByArea";
import FavoritesNav from "../../../../home/quick/FavoritesNav";
import { useHomeNav } from "./useHomeNav";
import { useProject } from "../../../../home/hooks/useProject";
import { useProjectCatalogs } from "../../../../home/hooks/useProjectCatalogs";
import { usePublicationCatalogs } from "../../../../publications/hooks/usePublicationCatalogs";
import type { SubRoute } from "../../../../../routes";
import { dashboardPath } from "../../../../../routes";
import EditIcon from "../../../../../shared/icons/actions/EditIcon";
import type { PublicationCreateData } from "../../../../../core/interfaces/publication.interface";

interface HomeNavProps {
  items: SubRoute[];
  pathname: string;
  canManage: boolean;
}

export default function HomeNav({ items, pathname, canManage }: HomeNavProps) {
  const { activeProject, actions } = useHomeNav(pathname);
  const { project } = useProject(activeProject?.id ?? 0);
  const { catalogs } = useProjectCatalogs();
  const publicationCatalogs = usePublicationCatalogs(canManage).data;

  return (
    <>
      <div className="mb-1">
        <NavLinks
          items={items.filter((item) => item.path === dashboardPath)}
          pathname={pathname}
        />
      </div>
      <div className="mb-1 flex flex-col gap-1">
        <button
          type="button"
          disabled={!activeProject}
          onClick={() => actions.setTaskOpen(true)}
          className="badge w-full disabled:opacity-50"
        >
          <EditIcon className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-left">Nueva tarea</span>
        </button>

        <button
          type="button"
          disabled={!activeProject || !canManage || !publicationCatalogs}
          onClick={() => actions.setPubOpen(true)}
          className="badge w-full disabled:cursor-not-allowed disabled:opacity-30"
        >
          <PublicationIcon className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-left">
            Crear publicación
          </span>
        </button>
      </div>

      <NavLinks
        items={items.filter((item) => item.path !== dashboardPath)}
        pathname={pathname}
      />

      <FavoritesNav />

      <NavGroup title="Proyectos">
        <ProjectsByArea currentPath={pathname} />
      </NavGroup>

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

      {actions.isPubOpen && activeProject && publicationCatalogs && (
        <PublicationForm
          catalogs={publicationCatalogs}
          defaultProjectId={activeProject.id}
          onClose={() => actions.setPubOpen(false)}
          onSubmit={async (data) => {
            await actions.createPublication(data as PublicationCreateData);
          }}
        />
      )}
    </>
  );
}
