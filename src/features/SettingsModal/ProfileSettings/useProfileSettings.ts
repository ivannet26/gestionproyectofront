import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SessionProfileUpdatePayload } from "../../../core/interfaces/auth.interface";
import { errorText } from "../../../core/api/httpClient";
import {
  getSessionProfile,
  updateSessionProfile,
} from "../../../core/services/authService";
import { useToast } from "../../../hooks/useToast";

type Field = "firstName" | "lastName" | "email" | "weeklyHours";

export function useProfileSettings() {
  const { addToast } = useToast();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["sessionProfile"],
    queryFn: getSessionProfile,
    staleTime: 60_000,
  });

  const profile = query.data ?? null;
  const [draft, setDraft] = useState({
    firstName: "",
    lastName: "",
    email: "",
    weeklyHours: "",
    password: "",
  });
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    firstName: false,
    lastName: false,
    email: false,
    weeklyHours: false,
  });

  const notified = useRef(false);
  useEffect(() => {
    if (notified.current || !query.error || query.data) return;
    notified.current = true;
    addToast({
      icon: "error",
      title: "No se pudo cargar el perfil",
      message: errorText(query.error),
    });
  }, [query.error, query.data, addToast]);

  const patch = useMutation({
    mutationFn: (payload: SessionProfileUpdatePayload) =>
      updateSessionProfile(payload),
    onSuccess: (data) => qc.setQueryData(["sessionProfile"], data),
    onError: (error) =>
      addToast({
        icon: "error",
        title: "No se pudo guardar",
        message: errorText(error),
      }),
  });

  const value = {
    firstName: touched.firstName
      ? draft.firstName
      : (profile?.first_names ?? ""),
    lastName: touched.lastName ? draft.lastName : (profile?.last_names ?? ""),
    email: touched.email ? draft.email : (profile?.email ?? ""),
    weeklyHours: touched.weeklyHours
      ? draft.weeklyHours
      : (profile?.weekly_hours ?? ""),
  };

  const setField = (field: Field, next: string) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setDraft((d) => ({ ...d, [field]: next }));
  };

  const save = async (
    field: Field,
    key: keyof SessionProfileUpdatePayload,
    current: string,
    required: boolean,
  ) => {
    if (!touched[field]) return;
    const next =
      field === "email"
        ? value[field].trim().toLowerCase()
        : value[field].trim();
    if ((required && !next) || next === current) {
      setTouched((t) => ({ ...t, [field]: false }));
      return;
    }
    try {
      await patch.mutateAsync({ [key]: next } as SessionProfileUpdatePayload);
      setTouched((t) => ({ ...t, [field]: false }));
      addToast({ icon: "success", title: "Perfil actualizado" });
    } catch {
      return;
    }
  };

  const savePassword = async () => {
    if (!draft.password) return;
    try {
      await patch.mutateAsync({ password: draft.password });
      setDraft((d) => ({ ...d, password: "" }));
      addToast({ icon: "success", title: "Contrasena actualizada" });
    } catch {
      return;
    }
  };

  return {
    currentName:
      `${value.firstName} ${value.lastName}`.trim() || (profile?.name ?? ""),
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
    weeklyHours: value.weeklyHours,
    password: draft.password,
    setPassword: (password: string) => setDraft((d) => ({ ...d, password })),
    updateFirstName: (v: string) => setField("firstName", v),
    updateLastName: (v: string) => setField("lastName", v),
    updateEmail: (v: string) => setField("email", v),
    updateWeeklyHours: (v: string) => setField("weeklyHours", v),
    saveFirstName: () =>
      save("firstName", "first_names", profile?.first_names ?? "", true),
    saveLastName: () =>
      save("lastName", "last_names", profile?.last_names ?? "", false),
    saveEmail: () => save("email", "email", profile?.email ?? "", true),
    saveWeeklyHours: () =>
      save("weeklyHours", "weekly_hours", profile?.weekly_hours ?? "", true),
    savePassword,
  };
}

