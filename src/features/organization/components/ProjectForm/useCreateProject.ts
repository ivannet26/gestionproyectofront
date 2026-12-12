import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { DefaultProjectPermission } from "./types";
import { useToast } from "../../../../hooks/useToast";
import { authService } from "../../../../core/services/authService";
import { listAreas } from "../../../../core/services/organizationService";
import {
  createProject,
  getProject,
  updateProject,
} from "../../../../core/services/projectService";
import type { Area } from "../../../../core/interfaces/organization.interface";
import type { CreateProjectPayload } from "../../../../core/interfaces/task.interface";

export function useCreateProject(projectId?: number, onClose?: () => void) {
  const isAdmin = authService.isAdmin();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [areaId, setAreaId] = useState<number | null>(null);
  const [defaultPermission, setDefaultPermission] =
    useState<DefaultProjectPermission>("readonly");

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const isEditing = Boolean(projectId);

  const { data: areas = [] } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    enabled: isAdmin,
    select: (data) =>
      Array.isArray(data) ? data.filter((area) => area.active) : [],
  });

  useEffect(() => {
    if (!isAdmin || !projectId) return;
    let active = true;

    queryClient
      .fetchQuery({
        queryKey: ["project", projectId],
        queryFn: () => getProject(projectId),
      })
      .then((project) => {
        if (!active) return;
        setName(project.name);
        setDescription(project.description || "");
        setAreaId(project.areas?.[0]?.id ?? null);
        setDefaultPermission(
          project.worker_create || project.worker_state || project.worker_edit
            ? "contribute"
            : "readonly",
        );
      })
      .catch(() => {
        if (!active) return;
        addToast({
          icon: "error",
          title: "No se pudo cargar el proyecto",
          message: "No se pudo cargar el proyecto a editar.",
        });
      });

    return () => {
      active = false;
    };
  }, [isAdmin, projectId, queryClient, addToast]);

  const saveMutation = useMutation({
    mutationFn: (payload: CreateProjectPayload) => {
      if (isEditing && projectId) {
        return updateProject(projectId, {
          name: payload.name,
          description: payload.description,
          area_ids: payload.area_ids,
          worker_contribute: payload.worker_contribute,
        });
      }
      return createProject(payload);
    },
    onSuccess: async (project, payload) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["projects"] }),
        queryClient.invalidateQueries({ queryKey: ["project", project.id] }),
      ]);
      addToast({
        icon: "success",
        title: isEditing ? "Proyecto actualizado" : "Proyecto creado",
        message: isEditing
          ? `Los cambios en "${payload.name}" fueron guardados.`
          : `El proyecto "${project.name}" se creó correctamente.`,
      });
      onClose?.();
      navigate(`/proyectos/${project.id}`);
    },
    onError: () => {
      addToast({
        icon: "error",
        title: isEditing
          ? "No se pudo actualizar el proyecto"
          : "No se pudo crear el proyecto",
        message: "No fue posible procesar el proyecto.",
      });
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAdmin || !name.trim() || saveMutation.isPending) return;

    if (!areaId) {
      addToast({
        icon: "error",
        title: "Área requerida",
        message: "Por favor selecciona un área operativa para el proyecto.",
      });
      return;
    }

    saveMutation.mutate({
      name: name.trim(),
      description: description.trim(),
      area_ids: [areaId],
      mode: "available",
      worker_ids: [],
      worker_contribute: defaultPermission === "contribute",
    });
  };

  return {
    isAdmin,
    name,
    setName,
    description,
    setDescription,
    areaId,
    setAreaId,
    defaultPermission,
    setDefaultPermission,
    areas,
    submitting: saveMutation.isPending,
    isEditing,
    handleSubmit,
  };
}
