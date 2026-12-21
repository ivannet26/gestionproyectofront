import { Link, Navigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { projectPath } from "../../routes";
import EmptyState from "../../shared/states/EmptyState/EmptyState";
import ProjectsIcon from "../../shared/icons/ProjectsIcon";
import { useProjects } from "./hooks/useProjects";
import { readLastProject } from "./utils/lastProject";

export default function HomeRedirect() {
  const { user } = useAuth();
  const isWorker = user?.role === "TRABAJADOR";
  const { projects, isFetching, isError } = useProjects({ refreshOnMount: isWorker, homeOnly: true });
  if (!user || isFetching) return null;
  if (isWorker && isError) return <Navigate to="/publicaciones" replace />;

  const remembered = isWorker ? readLastProject(user.id) : null;
  const project = projects.find(({ id }) => String(id) === remembered) ?? projects[0];
  if (project) {
    return <Navigate to={projectPath(project.id)} replace />;
  }

  return (
    <div className="flex min-h-full items-center justify-center p-6 text-sm text-neutral-500 dark:text-neutral-400">
      <div className="flex max-w-md flex-col items-center text-center">
        <EmptyState
          icon={ProjectsIcon}
          message="Sin proyectos asignados. Aún no formas parte de ningún proyecto. Puedes revisar las ofertas disponibles en Publicaciones o solicitar al administrador que te añada."
        />
        <Link
          to="/publicaciones"
          className="btn-primary mt-3 inline-flex items-center rounded-md px-3 py-1.5 text-xs font-medium"
        >
          Ver publicaciones
        </Link>
      </div>
    </div>
  );
}
