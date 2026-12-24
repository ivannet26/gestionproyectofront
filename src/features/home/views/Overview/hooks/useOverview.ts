import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { getProjectCharts } from "../../../../../core/services/projectService";
import { getProyectoEstados } from "../../../../../core/services/proyectoEstadoService";
import type { ProjectChartsResponse } from "../../../../../core/interfaces/projectOverview.interface";
import { useToast } from "../../../../../hooks/useToast";
import { errorText } from "../../../../../core/api/httpClient";

export function useProjectCharts(projectId: number) {
  const { addToast } = useToast();
  const notified = useRef(false);
  const enabled = Number.isSafeInteger(projectId) && projectId > 0;

  const chartsQuery = useQuery<ProjectChartsResponse>({
    queryKey: ["projectCharts", projectId],
    queryFn: () => getProjectCharts(projectId),
    enabled,
    staleTime: 60_000,
  });

  const statusQuery = useQuery({
    queryKey: ["proyectoEstados", projectId],
    queryFn: () => getProyectoEstados(projectId),
    enabled,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (notified.current || !chartsQuery.error) return;
    notified.current = true;
    addToast({ icon: "error", title: "Error al cargar metricas", message: errorText(chartsQuery.error) });
  }, [chartsQuery.error, addToast]);

  const statusColors = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of statusQuery.data ?? []) {
      map[s.nombre.toLowerCase().trim()] = s.color;
    }
    return map;
  }, [statusQuery.data]);

  return {
    data: chartsQuery.data ?? null,
    isLoading: chartsQuery.isLoading || statusQuery.isLoading,
    statusColors,
  };
}
