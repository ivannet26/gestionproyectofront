import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorText } from "../../../core/api/httpClient";
import type { Area } from "../../../core/interfaces/organization.interface";
import type { CreateProjectPayload, Project } from "../../../core/interfaces/task.interface";
import { listAreas } from "../../../core/services/organizationService";
import { updateProject } from "../../../core/services/projectService";
import { useToast } from "../../../hooks/useToast";

export function usePanel(project: Project, onClose: () => void) {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const initialAreaId = project.areas?.[0]?.id ?? null;
  const initialEndDate = project.end_date ? project.end_date.slice(0, 10) : "";

  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [areaId, setAreaId] = useState<number | null>(initialAreaId);
  const [endDate, setEndDate] = useState(initialEndDate);

  const dirty: Partial<CreateProjectPayload> = {};
  if (name.trim() !== project.name.trim()) dirty.name = name.trim();
  if (description.trim() !== (project.description ?? "").trim())
    dirty.description = description.trim();
  if (areaId !== initialAreaId) dirty.area_ids = areaId ? [areaId] : [];
  if (endDate !== initialEndDate) dirty.end_date = endDate || null;

  const isDirty = Object.keys(dirty).length > 0;

  const { data: areas = [], isLoading: areasLoading } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    select: (data) =>
      Array.isArray(data) ? data.filter((area) => area.active) : [],
  });

  const save = useMutation({
    mutationFn: () => updateProject(project.id, dirty),
    onSuccess: (updated) => {
      queryClient.setQueryData<Project | null>(
        ["project", project.id],
        (prev) => (prev ? { ...prev, ...updated } : updated),
      );
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      addToast({
        icon: "success",
        title: "Proyecto actualizado",
        message: `Los cambios en "${updated.name}" fueron guardados.`,
      });
      onClose();
    },
    onError: (err) => {
      addToast({
        icon: "error",
        title: "No se pudo actualizar el proyecto",
        message: errorText(err),
      });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (save.isPending || !isDirty) return;
    if (!name.trim()) {
      addToast({
        icon: "error",
        title: "Nombre requerido",
        message: "El proyecto necesita un nombre.",
      });
      return;
    }
    if (!areaId) {
      addToast({
        icon: "error",
        title: "Área requerida",
        message: "Por favor selecciona un área operativa para el proyecto.",
      });
      return;
    }
    save.mutate();
  };

  return {
    name,
    setName,
    description,
    setDescription,
    areaId,
    setAreaId,
    endDate,
    setEndDate,
    areas,
    areasLoading,
    isDirty,
    submitting: save.isPending,
    handleSubmit,
  };
}
