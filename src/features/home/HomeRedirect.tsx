import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import EmptyState from "../../shared/states/EmptyState/EmptyState";
import { useProjects } from "./hooks/useProjects";

export default function HomeRedirect() {
  const { projects, isLoading } = useProjects();
  const navigate = useNavigate();

  useEffect(() => {
    if (projects.length > 0) {
      navigate(`/proyectos/${projects[0].id}`, { replace: true });
    }
  }, [projects, navigate]);

  if (isLoading || projects.length > 0) {
    return null;
  }

  return (
    <div className="flex min-h-full items-center justify-center p-6 text-sm text-neutral-500 dark:text-neutral-400">
      <div className="flex max-w-md flex-col items-center text-center">
        <EmptyState
          iconName="projects"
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
