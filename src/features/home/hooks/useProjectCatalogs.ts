import { useQuery } from "@tanstack/react-query";
import type { ProjectCatalogs } from "../../../core/interfaces/project.interface";
import { getProjectCatalogs } from "../../../core/services/projectService";
import { ApiError, errorText } from "../../../core/api/httpClient";
import { useToast } from "../../../hooks/useToast";
import { useAuth } from "../../../hooks/useAuth";

const initialCatalogs: ProjectCatalogs = {
  areas: [],
  states: [],
  priorities: [],
};

export function useProjectCatalogs() {
  const { addToast } = useToast();
  const { isAuthenticated } = useAuth();

  const { data: catalogs = initialCatalogs } = useQuery<ProjectCatalogs>({
    queryKey: ["projectCatalogs"],
    enabled: isAuthenticated,
    queryFn: async () => {
      try {
        return await getProjectCatalogs();
      } catch (err) {
        addToast({
          icon: "error",
          title:
            err instanceof ApiError && err.title
              ? err.title
              : "Error al cargar catálogos",
          message: errorText(err),
        });
        throw err;
      }
    },
    staleTime: 1000 * 60 * 30,
  });

  return { catalogs };
}
