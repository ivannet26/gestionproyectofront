import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MySpecialty } from "../../../core/interfaces/worker.interface";
import { errorText } from "../../../core/api/httpClient";
import { listSpecialties } from "../../../core/services/organizationService";
import {
  addMySpecialty,
  listMySpecialties,
  removeMySpecialty,
} from "../../../core/services/workerService";
import { useToast } from "../../../hooks/useToast";

export function useSpecialtiesSettings() {
  const { addToast } = useToast();
  const qc = useQueryClient();
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("1");

  const specialtiesQuery = useQuery({
    queryKey: ["mySpecialties"],
    queryFn: listMySpecialties,
    staleTime: 60_000,
  });
  const catalogQuery = useQuery({
    queryKey: ["specialties"],
    queryFn: listSpecialties,
    staleTime: 60_000,
  });

  const addMutation = useMutation({
    mutationFn: (payload: { specialty_id: number; level: number }) =>
      addMySpecialty(payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["mySpecialties"] });
      setSelectedSpecialty("");
      addToast({ icon: "success", title: "Especialidad agregada" });
    },
    onError: (error) =>
      addToast({
        icon: "error",
        title: "No se pudo agregar",
        message: errorText(error),
      }),
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => removeMySpecialty(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["mySpecialties"] });
      addToast({ icon: "success", title: "Especialidad eliminada" });
    },
    onError: (error) =>
      addToast({
        icon: "error",
        title: "No se pudo quitar",
        message: errorText(error),
      }),
  });

  const specialties = specialtiesQuery.data ?? [];
  const catalog = (catalogQuery.data ?? []).filter(
    (item) => !specialties.some((mine) => mine.id === item.id),
  );

  return {
    loading: specialtiesQuery.isLoading || catalogQuery.isLoading,
    saving: addMutation.isPending || removeMutation.isPending,
    specialties,
    catalog,
    selectedSpecialty,
    setSelectedSpecialty,
    selectedLevel,
    setSelectedLevel,
    addSpecialty: () => {
      if (!selectedSpecialty) return;
      addMutation.mutate({
        specialty_id: Number(selectedSpecialty),
        level: Number(selectedLevel) || 1,
      });
    },
    removeSpecialty: (specialty: MySpecialty) =>
      removeMutation.mutate(specialty.id),
  };
}

