import { Link, Navigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { projectPath } from "../../routes";
import EmptyState from "../../shared/states/EmptyState/EmptyState";
import { useProjects } from "./hooks/useProjects";
import { readLastProject } from "./utils/lastProject";

export default function HomeRedirect() {
  const { user } = useAuth();
  const isWorker = user?.role === "TRABAJADOR";
  const { projects, isFetching, isError } = useProjects({ refreshOnMount: isWorker });
  if (!user || isFetching) return null;
  if (isWorker && isError) return <Navigate to="/publicaciones" replace />;

  const remembered = isWorker ? readLastProject(user.id) : null;
  const project = projects.find(({ id }) => String(id) === remembered) ?? projects[0];
  if (project) {
    return <Navigate to={projectPath(project.id)} replace />;
  }

  return (
    <main
      id="main-content"
      className="flex min-h-full items-center justify-center p-6 text-sm text-neutral-500 dark:text-neutral-400"
    >
      <div className="flex max-w-md flex-col items-center text-center">
        <EmptyState
          iconName="projects"
          message="Sin proyectos asignados. Aún no formas parte de ningún proyecto. Puedes revisar las ofertas disponibles en Publicaciones o solicitar al administrador que te añada."
        />
        <Link
          to="/publicaciones"
          className="mt-3 inline-flex items-center rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-100 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          Ver publicaciones
        </Link>
      </div>
    </main>
  );
}
