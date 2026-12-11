import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SessionProfileUpdatePayload } from "../../core/interfaces/auth.interface";
import type { MySpecialty } from "../../core/interfaces/worker.interface";
import { useTheme } from "../../hooks/useTheme";
import { useAccentColor } from "../../hooks/useAccentColor";
import { useToast } from "../../hooks/useToast";
import {
  getSessionProfile,
  updateSessionProfile,
} from "../../core/services/authService";
import {
  addMySpecialty,
  listMySpecialties,
  removeMySpecialty,
} from "../../core/services/workerService";
import { listSpecialties } from "../../core/services/organizationService";

export function useSettings() {
  const { theme, setTheme } = useTheme();
  const { accent, setAccent, options: accentOptions } = useAccentColor();
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ["sessionProfile"],
    queryFn: getSessionProfile,
  });
  const specialtiesQuery = useQuery({
    queryKey: ["mySpecialties"],
    queryFn: listMySpecialties,
  });
  const catalogQuery = useQuery({
    queryKey: ["specialties"],
    queryFn: listSpecialties,
  });

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [weeklyHours, setWeeklyHours] = useState("");
  const [firstNameTouched, setFirstNameTouched] = useState(false);
  const [lastNameTouched, setLastNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [weeklyHoursTouched, setWeeklyHoursTouched] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("1");

  const loadErrorNotified = useRef(false);
  useEffect(() => {
    if (
      !loadErrorNotified.current &&
      profileQuery.error &&
      !profileQuery.data
    ) {
      loadErrorNotified.current = true;
      addToast({
        icon: "error",
        title: "No se pudo cargar el perfil",
        message: "Revisa tu conexión e inténtalo de nuevo.",
      });
    }
  }, [profileQuery.error, profileQuery.data, addToast]);

  const profile = profileQuery.data ?? null;
  const specialties = specialtiesQuery.data ?? [];
  const catalog = (catalogQuery.data ?? []).filter(
    (item) => !specialties.some((mine) => mine.id === item.id),
  );

  const currentFirstName = firstNameTouched
    ? firstName
    : (profile?.first_names ?? "");
  const currentLastName = lastNameTouched
    ? lastName
    : (profile?.last_names ?? "");
  const currentEmail = emailTouched ? email : (profile?.email ?? "");
  const currentWeeklyHours = weeklyHoursTouched
    ? weeklyHours
    : (profile?.weekly_hours ?? "");
  const currentName =
    `${currentFirstName} ${currentLastName}`.trim() || (profile?.name ?? "");

  const addSpecialtyMutation = useMutation({
    mutationFn: ({ specialtyId, level }: { specialtyId: number; level: number }) =>
      addMySpecialty({ specialty_id: specialtyId, level }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["mySpecialties"] });
      setSelectedSpecialty("");
    },
    onError: () => {
      addToast({
        icon: "error",
        title: "No se pudo agregar",
        message: "Inténtalo de nuevo.",
      });
    },
  });

  const removeSpecialtyMutation = useMutation({
    mutationFn: (specialtyId: number) => removeMySpecialty(specialtyId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["mySpecialties"] });
    },
    onError: () => {
      addToast({
        icon: "error",
        title: "No se pudo quitar",
        message: "Inténtalo de nuevo.",
      });
    },
  });

  async function saveProfilePatch(
    payload: SessionProfileUpdatePayload,
    onSuccess: () => void,
    successToast?: { title: string; message: string },
  ) {
    try {
      const updated = await updateSessionProfile(payload);
      queryClient.setQueryData(["sessionProfile"], updated);
      onSuccess();
      if (successToast) {
        addToast({ icon: "success", ...successToast });
      }
    } catch (error) {
      addToast({
        icon: "error",
        title: "No se pudo guardar",
        message:
          error instanceof Error
            ? error.message
            : "Revisa los datos e inténtalo de nuevo.",
      });
    }
  }

  async function saveFirstName() {
    if (!firstNameTouched) return;
    const trimmed = currentFirstName.trim();
    if (!trimmed || trimmed === (profile?.first_names ?? "")) {
      setFirstNameTouched(false);
      return;
    }
    await saveProfilePatch({ first_names: trimmed }, () =>
      setFirstNameTouched(false),
    );
  }

  async function saveLastName() {
    if (!lastNameTouched) return;
    const trimmed = currentLastName.trim();
    if (trimmed === (profile?.last_names ?? "")) {
      setLastNameTouched(false);
      return;
    }
    await saveProfilePatch({ last_names: trimmed }, () =>
      setLastNameTouched(false),
    );
  }

  async function saveEmail() {
    if (!emailTouched) return;
    const trimmed = currentEmail.trim().toLowerCase();
    if (!trimmed || trimmed === (profile?.email ?? "")) {
      setEmailTouched(false);
      return;
    }
    await saveProfilePatch({ email: trimmed }, () => setEmailTouched(false));
  }

  async function saveWeeklyHours() {
    if (!weeklyHoursTouched) return;
    const trimmed = currentWeeklyHours.trim();
    if (!trimmed || trimmed === (profile?.weekly_hours ?? "")) {
      setWeeklyHoursTouched(false);
      return;
    }
    await saveProfilePatch({ weekly_hours: trimmed }, () =>
      setWeeklyHoursTouched(false),
    );
  }

  async function savePassword() {
    if (!password) return;
    await saveProfilePatch(
      { password },
      () => setPassword(""),
      {
        title: "Contraseña actualizada",
        message: "Los cambios se guardaron.",
      },
    );
  }

  return {
    profile,
    profileLoading: profileQuery.isLoading,
    theme,
    setTheme,
    accent,
    setAccent,
    accentOptions,
    currentName,
    firstName: currentFirstName,
    lastName: currentLastName,
    email: currentEmail,
    password,
    setPassword,
    updateFirstName: (value: string) => {
      setFirstNameTouched(true);
      setFirstName(value);
    },
    updateLastName: (value: string) => {
      setLastNameTouched(true);
      setLastName(value);
    },
    updateEmail: (value: string) => {
      setEmailTouched(true);
      setEmail(value);
    },
    saveFirstName,
    saveLastName,
    saveEmail,
    saveWeeklyHours,
    savePassword,
    weeklyHours: currentWeeklyHours,
    updateWeeklyHours: (value: string) => {
      setWeeklyHoursTouched(true);
      setWeeklyHours(value);
    },
    selectedLevel,
    setSelectedLevel,
    loading: specialtiesQuery.isLoading || catalogQuery.isLoading,
    specialties,
    catalog,
    saving: addSpecialtyMutation.isPending || removeSpecialtyMutation.isPending,
    selectedSpecialty,
    setSelectedSpecialty,
    addSpecialty: () => {
      if (!selectedSpecialty) return;
      addSpecialtyMutation.mutate({
        specialtyId: Number(selectedSpecialty),
        level: Number(selectedLevel) || 1,
      });
    },
    removeSpecialty: (specialty: MySpecialty) =>
      removeSpecialtyMutation.mutate(specialty.id),
  };
}

export type SettingsController = ReturnType<typeof useSettings>;
