import { useHomeActions } from "../../../../home/hooks/useHomeActions";
import { useProjects } from "../../../../home/hooks/useProjects";
import { projectPath } from "../../../../../routes";

export function useHomeNav(pathname: string) {
  const { projects } = useProjects({ homeOnly: true });

  const activeProject = pathname.startsWith("/proyectos/")
    ? projects.find((project) => pathname === projectPath(project.id)) ?? null
    : projects[0] ?? null;

  const actions = useHomeActions(activeProject);

  return { activeProject, actions };
}
