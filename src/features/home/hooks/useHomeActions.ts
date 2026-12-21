import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTask } from "../../../core/services/taskService";
import { createPublication } from "../../../core/services/publicationService";
import { useToast } from "../../../hooks/useToast";
import { refreshAfterTaskCreation, refreshProjectState } from "../utils/projectQueries";
import { errorText } from "../../../core/api/httpClient";
import type { ProjectSummary } from "../../../core/interfaces/project.interface";
import type { TaskFormPayload } from "../../../core/interfaces/task.interface";
import type { PublicationCreateData } from "../../../core/interfaces/publication.interface";

export function useHomeActions(project: ProjectSummary | null) {
  const [isTaskOpen, setTaskOpen] = useState(false);
  const [isPubOpen, setPubOpen] = useState(false);
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  const taskMutation = useMutation({
    mutationFn: async (payload: TaskFormPayload) => {
      if (!project) throw new Error("No hay proyecto activo");
      return createTask(project.id, payload as never);
    },
    onSuccess: () => {
      if (project) {
        refreshAfterTaskCreation(queryClient, project.id);
        queryClient.invalidateQueries({ queryKey: ["tasks", project.id] });
      }
      setTaskOpen(false);
      addToast({
        icon: "success",
        title: "Tarea creada",
        message: "La tarea se añadió correctamente.",
      });
    },
    onError: (error) => {
      addToast({
        icon: "error",
        title: "No se pudo crear la tarea",
        message: errorText(error),
      });
    },
  });

  const pubMutation = useMutation({
    mutationFn: async (payload: PublicationCreateData) => {
      if (!project) throw new Error("No hay proyecto activo");
      return createPublication(payload);
    },
    onSuccess: (publication) => {
      refreshProjectState(queryClient, publication.project.id);
      queryClient.invalidateQueries({ queryKey: ["publications"] });
      setPubOpen(false);
      addToast({
        icon: "success",
        title: "Publicación creada",
        message: "La publicación se guardó correctamente.",
      });
    },
    onError: (error) => {
      addToast({
        icon: "error",
        title: "No se pudo crear la publicación",
        message: errorText(error),
      });
    },
  });

  return {
    isTaskOpen,
    setTaskOpen,
    isPubOpen,
    setPubOpen,
    createTask: taskMutation.mutateAsync,
    createPublication: pubMutation.mutateAsync,
    isSavingTask: taskMutation.isPending,
    isSavingPublication: pubMutation.isPending,
  };
}
