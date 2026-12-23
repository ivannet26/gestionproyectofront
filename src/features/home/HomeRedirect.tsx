import { Navigate, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { projectPath } from "../../routes";
import EmptyState from "../../shared/states/EmptyState/EmptyState";
import EmptyProjectIcon from "../../shared/icons/illustrations/EmptyProjectIcon";
import { useProjects } from "./hooks/useProjects";
import { readLastProject } from "./utils/lastProject";
import Button from "../../shared/components/Button/Button";

export default function HomeRedirect() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isWorker = user?.role === "TRABAJADOR";
  const { projects, isLoading, isError } = useProjects({ homeOnly: true });

  if (!user || isLoading) return null;
  if (isWorker && isError && projects.length === 0)
    return <Navigate to="/publicaciones" replace />;

  const homeProjects = isWorker
    ? projects.filter((project) => project.sidebar_assigned)
    : projects;
  const remembered = isWorker ? readLastProject(user.id) : null;
  const project =
    homeProjects.find(({ id }) => String(id) === remembered) ?? homeProjects[0];

  if (project) {
    return <Navigate to={projectPath(project.id)} replace />;
  }

  return (
    <div className="flex min-h-full items-center justify-center p-6 text-sm text-neutral-500 dark:text-neutral-400">
      <div className="flex max-w-md flex-col items-center text-center">
        <EmptyState
          icon={EmptyProjectIcon}
          title={
            isWorker
              ? "Aún no tienes proyectos asignados"
              : "No hay proyectos disponibles"
          }
          description={
            "Cuando te asignen a un proyecto aparecerá aquí. Mientras tanto, puedes revisar las publicaciones."
          }
          actions={
            <Button
              variant="secondary"
              onClick={() => navigate("/publicaciones")}
              size="base"
            >
              Ver publicaciones
            </Button>
          }
        />
      </div>
    </div>
  );
}
