import { useQuery } from "@tanstack/react-query";
import type { ProjectSummary } from "../../../core/interfaces/project.interface";
import { getProjects } from "../../../core/services/projectService";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import {
  ApiError,
  checkSession,
  errorText,
  sessionVersion,
} from "../../../core/api/httpClient";

function homeProjects(projects: ProjectSummary[]) {
  return projects.filter((project) => project.state_code !== "COMPLETADO");
}

export function useProjects({ homeOnly = false } = {}) {
  const { addToast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const epoch = sessionVersion();

  const {
    data: projects = [],
    refetch,
    isLoading,
    isFetching,
    isError,
  } = useQuery<ProjectSummary[]>({
    queryKey: ["projects", user?.id],
    select: homeOnly ? homeProjects : undefined,
    enabled: isAuthenticated,
    queryFn: async () => {
      checkSession(epoch);
      try {
        const data = await getProjects();
        checkSession(epoch);
        return Array.isArray(data) ? data : [];
      } catch (err) {
        checkSession(epoch);
        addToast({
          icon: "error",
          title:
            err instanceof ApiError && err.title
              ? err.title
              : "Error al cargar proyectos",
          message: errorText(err),
        });
        throw err;
      }
    },
    staleTime: 1000 * 60 * 5,
  });

  return { projects, refetch, isLoading, isFetching, isError };
}
