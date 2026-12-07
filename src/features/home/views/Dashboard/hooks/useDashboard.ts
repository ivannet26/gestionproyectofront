import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { getDashboardStatistics } from "../../../../../core/services/dashboardService";
import { listWorkers } from "../../../../../core/services/workerService";
import { useAuth } from "../../../../../hooks/useAuth";
import { useToast } from "../../../../../hooks/useToast";
import { useProjects } from "../../../hooks/useProjects";
import { readFilters } from "../utils/format";

export function useDashboard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [params, setParams] = useSearchParams();
  const { days, filters } = readFilters(params);
  const { projects } = useProjects();
  const scope = projects.filter((project) => project.state_code !== "CANCELADO");
  const areas = [...new Map(scope.flatMap((p) => p.areas.map((a) => [a.id, a] as const))).values()].sort(
    (a, b) => a.name.localeCompare(b.name, "es"),
  );
  const people = useQuery({
    queryKey: ["workers"],
    queryFn: () => listWorkers(),
    staleTime: 300_000,
    enabled: !!user,
  });
  const query = useQuery({
    queryKey: ["dashboardStatistics", user?.id, filters],
    queryFn: ({ signal }) => getDashboardStatistics(filters, signal),
    enabled: !!user,
    staleTime: 60_000,
    retry: 1,
  });
  useEffect(() => {
    if (query.error)
      addToast({
        icon: "error",
        title: "No se pudieron cargar las estadísticas",
        message: "Vuelve a intentarlo.",
      });
    if (people.error)
      addToast({
        icon: "error",
        title: "Responsables no disponibles",
        message: "Puedes usar los demás filtros.",
      });
  }, [query.error, people.error, addToast]);

  function change(key: string, value: string) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key === "area_id") next.delete("project_id");
      return next;
    });
  }

  return {
    query,
    days,
    filters,
    change,
    areas,
    projects: scope.filter((p) => !filters.area_id || p.areas.some((a) => a.id === filters.area_id)),
    workers: (people.data ?? []).map((w) => ({ id: w.id, name: [w.first_names, w.last_names].join(" ") })),
  };
}
