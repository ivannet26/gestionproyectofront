import { useHomeActions } from "../../../../home/hooks/useHomeActions";
import { useProjects } from "../../../../home/hooks/useProjects";
import { projectPath } from "../../../../../routes";
import { useAuth } from "../../../../../hooks/useAuth";

export function useHomeNav(pathname: string) {
  const { user } = useAuth();
  const { projects } = useProjects({ homeOnly: true });
  const taskProjects =
    user?.role === "TRABAJADOR"
      ? projects.filter((project) => project.sidebar_assigned)
      : projects;

  const activeProject = pathname.startsWith("/proyectos/")
    ? (taskProjects.find(
        (project) => pathname === projectPath(project.id),
      ) ?? null)
    : (taskProjects[0] ?? null);

  const actions = useHomeActions(activeProject);

  return { activeProject, actions };
}
