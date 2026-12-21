import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorText } from "../../../core/api/httpClient";
import type { Area } from "../../../core/interfaces/organization.interface";
import type { Project } from "../../../core/interfaces/task.interface";
import { listAreas } from "../../../core/services/organizationService";
import { updateProject } from "../../../core/services/projectService";
import { useToast } from "../../../hooks/useToast";
import { useProject } from "./useProject";
import { projectStates } from "../utils/projectState";
import { refreshProjectLists } from "../utils/projectQueries";

export function useProjectPanel(projectId: number) {
  const { project, addParticipants } = useProject(projectId);
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [confirming, setConfirming] = useState(false);

  const { data: areas = [] } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    select: (data) =>
      Array.isArray(data) ? data.filter((area) => area.active) : [],
  });

  const save = useMutation({
    scope: { id: `project-panel-${projectId}` },
    mutationFn: (patch: Parameters<typeof updateProject>[1]) =>
      updateProject(projectId, patch),
    onSuccess: (updated, patch) => {
      queryClient.setQueryData<Project | null>(
        ["project", projectId],
        (prev) => (prev ? { ...prev, ...updated } : updated),
      );
      refreshProjectLists(queryClient);
      if ("state_code" in patch) {
        void queryClient.invalidateQueries({ queryKey: ["projectCharts", projectId] });
        if (!updated.permissions.manage) {
          void queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
        }
      }
      addToast({ icon: "success", title: "Proyecto actualizado correctamente" });
    },
    onError: (err, patch) => {
      if ("state_code" in patch) {
        void queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      }
      addToast({
        icon: "error",
        title: "No se pudo actualizar el proyecto",
        message: errorText(err),
      });
    },
  });

  return {
    project,
    addParticipants,
    areas,
    confirming,
    saving: save.isPending,
    cancelConclusion: () => setConfirming(false),
    conclude: () => {
      setConfirming(false);
      save.mutate({ state_code: "COMPLETADO" });
    },
    updateState: (value: string) => {
      const state = projectStates.find(({ code }) => code === value);
      if (!state || !project?.permissions.manage || state.code === project.state_code) return;
      if (state.code === "COMPLETADO") setConfirming(true);
      else save.mutate({ state_code: state.code });
    },
    saveName: (value: string, current: string) => {
      const name = value.trim();
      if (name && name !== current.trim()) save.mutate({ name });
    },
    saveDescription: (value: string, current: string) => {
      const description = value.trim();
      if (description !== current.trim()) save.mutate({ description });
    },
    updateArea: (areaId: number | null) =>
      save.mutate({ area_ids: areaId ? [areaId] : [] }),
    updateStartDate: (value: string, endDate?: string | null) => {
      if (value && endDate && value > endDate.slice(0, 10)) {
        addToast({
          icon: "alert",
          title: "Fecha de inicio inválida",
          message: "El inicio no puede ser posterior a la fecha límite.",
        });
        return false;
      }
      save.mutate({ start_date: value || null });
      return true;
    },
    updateEndDate: (value: string, startDate?: string | null) => {
      if (value && startDate && value < startDate.slice(0, 10)) {
        addToast({
          icon: "alert",
          title: "Fecha límite inválida",
          message: "La fecha límite no puede ser anterior al inicio.",
        });
        return false;
      }
      save.mutate({ end_date: value || null });
      return true;
    },
  };
}
