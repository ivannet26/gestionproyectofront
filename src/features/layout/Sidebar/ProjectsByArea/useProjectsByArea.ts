import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listAreas } from "../../../../core/services/organizationService";
import { setProjectFavorite } from "../../../../core/services/projectService";
import { errorText } from "../../../../core/api/httpClient";
import { useAuth } from "../../../../hooks/useAuth";
import { useToast } from "../../../../hooks/useToast";
import { useProjects } from "../../../home/hooks/useProjects";
import type { Area } from "../../../../core/interfaces/organization.interface";
import type {
  ProjectArea,
  ProjectAreaGroup,
  ProjectSummary,
} from "../../../../core/interfaces/project.interface";

const NO_AREA_NAME = "Sin área";

export function useProjectsByArea() {
  const { user, isAdmin } = useAuth();
  const { projects: allProjects, isLoading: projectsLoading } = useProjects({ homeOnly: true });
  const projects = useMemo(
    () =>
      isAdmin
        ? allProjects
        : allProjects.filter((project) => project.sidebar_assigned),
    [allProjects, isAdmin],
  );
  const showAllAreas = isAdmin || Boolean(user?.all_areas);

  const { data: areas = [], isLoading: areasLoading } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    enabled: showAllAreas,
    select: (data) =>
      Array.isArray(data) ? data.filter((area) => area.active) : [],
  });

  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const favoriteMutation = useMutation({
    mutationFn: (project: ProjectSummary) =>
      setProjectFavorite(project.id, true),
    onSuccess: async (_, project) => {
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
      addToast({
        icon: "success",
        title: "Añadido a favoritos",
        message: `"${project.name}" está en tus favoritos.`,
      });
    },
    onError: (error) => {
      addToast({
        icon: "error",
        title: "No se pudo añadir a favoritos",
        message: errorText(error),
      });
    },
  });

  const groups = useMemo<ProjectAreaGroup[]>(() => {
    const map = new Map<number, ProjectAreaGroup>();

    if (showAllAreas) {
      for (const area of areas) {
        map.set(area.id, { id: area.id, name: area.name, projects: [] });
      }
    }

    for (const project of projects) {
      const projectAreas = project.areas?.length
        ? project.areas
        : [{ id: 0, name: NO_AREA_NAME }];

      for (const area of projectAreas) {
        const group = map.get(area.id) ?? { ...area, projects: [] };
        group.projects.push(project);
        map.set(area.id, group);
      }
    }

    return [...map.values()].sort((a, b) => {
      if (a.id === 0) return 1;
      if (b.id === 0) return -1;
      return a.name.localeCompare(b.name);
    });
  }, [areas, projects, showAllAreas]);

  const flat = useMemo<ProjectSummary[]>(
    () => [...projects].sort((a, b) => a.name.localeCompare(b.name, "es")),
    [projects],
  );

  const availableAreas = useMemo<ProjectArea[]>(() => {
    const source = showAllAreas ? areas : (user?.areas ?? []);
    return source
      .map((area) => ({ id: area.id, name: area.name }))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [showAllAreas, areas, user?.areas]);

  return {
    groups,
    areas: availableAreas,
    projects: flat,
    grouped: showAllAreas,
    isAdmin,
    isLoading: projectsLoading || areasLoading,
    addFavorite: (project: ProjectSummary) => favoriteMutation.mutate(project),
  };
}
