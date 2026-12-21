import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useSearchParams } from "react-router";
import { getProjects } from "../../../core/services/projectService";
import {
  createArea,
  listAreas,
  updateArea,
} from "../../../core/services/organizationService";
import type { ProjectSummary } from "../../../core/interfaces/project.interface";
import type { Area, AreaWriteData } from "../../../core/interfaces/organization.interface";
import { useToast } from "../../../hooks/useToast";
import { errorText } from "../../../core/api/httpClient";

export type ProjectSort = "asc" | "desc" | "recent" | "oldest";

interface AreaMutationVariables {
  id?: number;
  data: AreaWriteData;
}

export function useAreaProjectsPage() {
  const { areaId: areaIdParam } = useParams<{ areaId: string }>();
  const areaId = Number(areaIdParam);
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [sort, setSort] = useState<ProjectSort>("asc");
  const [areaModal, setAreaModal] = useState<
    { mode: "create" } | { mode: "edit"; area: Area } | null
  >(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: areas = [], isLoading: areasLoading } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    select: (data) => (Array.isArray(data) ? data : []),
  });

  const { data: projects = [], isLoading: projectsLoading } = useQuery<
    ProjectSummary[]
  >({
    queryKey: ["projects"],
    queryFn: getProjects,
    select: (data) => (Array.isArray(data) ? data : []),
  });

  const area = useMemo(
    () => areas.find((item) => item.id === areaId) ?? null,
    [areas, areaId],
  );

  const projectModal =
    searchParams.get("modal") === "proyecto"
      ? ({ mode: "create" } as const)
      : null;

  const closeProjectModal = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("modal");
    setSearchParams(next, { replace: true });
  };

  const areaMutation = useMutation({
    mutationFn: ({ id, data }: AreaMutationVariables) =>
      id ? updateArea(id, data) : createArea(data),
    onSuccess: async (_, { id, data }) => {
      setAreaModal(null);
      addToast({
        icon: "success",
        title: id ? "Área actualizada" : "Área creada",
        message: `Área "${data.name}" ${id ? "guardada" : "creada"}.`,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["areas"] }),
        queryClient.invalidateQueries({ queryKey: ["projects"] }),
      ]);
    },
    onError: (error) => {
      addToast({
        icon: "error",
        title: "No se pudo guardar el área",
        message: errorText(error),
      });
    },
  });

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => {
        const matchesArea = Number.isInteger(areaId) && p.areas?.some((a) => a.id === areaId);
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q);
        const matchesState = !stateFilter || stateFilter === p.state_code;
        return matchesArea && matchesSearch && matchesState;
      })
      .sort((a, b) => {
        if (sort === "desc") return b.name.localeCompare(a.name);
        if (sort === "recent")
          return (b.start_date || "").localeCompare(a.start_date || "");
        if (sort === "oldest")
          return (a.start_date || "").localeCompare(b.start_date || "");
        return a.name.localeCompare(b.name);
      });
  }, [projects, areaId, search, stateFilter, sort]);

  const saveArea = (data: AreaWriteData) => {
    if (!areaModal) return;
    areaMutation.mutate({
      id: areaModal.mode === "edit" ? areaModal.area.id : undefined,
      data,
    });
  };

  return {
    isLoading: areasLoading || projectsLoading,
    area,
    filteredProjects,
    search,
    setSearch,
    stateFilter,
    setStateFilter,
    sort,
    setSort,
    areaModal,
    setAreaModal,
    projectModal,
    closeProjectModal,
    submitting: areaMutation.isPending,
    saveArea,
  };
}
