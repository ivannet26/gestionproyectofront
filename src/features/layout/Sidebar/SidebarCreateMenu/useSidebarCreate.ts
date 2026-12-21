import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactElement } from "react";
import { useLocation } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Area,
  AreaWriteData,
  SpecialtyWriteData,
  TeamWriteData,
} from "../../../../core/interfaces/organization.interface";
import {
  createArea,
  createSpecialty,
  createTeam,
  listAreas,
} from "../../../../core/services/organizationService";
import { useToast } from "../../../../hooks/useToast";
import { errorText } from "../../../../core/api/httpClient";
import type { IconProps } from "../../../../shared/icons/types";
import { useHomeNav } from "../SectionNav/HomeNav/useHomeNav";
import { useProject } from "../../../home/hooks/useProject";
import { useProjectCatalogs } from "../../../home/hooks/useProjectCatalogs";
import { usePublicationOptions } from "../../../publications/hooks/usePublicationOptions";
import BuildingIcon from "../../../../shared/icons/BuildingIcon";
import FileIcon from "../../../../shared/icons/FileIcon";
import FolderIcon from "../../../../shared/icons/FolderIcon";
import PublicationIcon from "../../../../shared/icons/PublicationIcon";
import EditIcon from "../../../../shared/icons/actions/EditIcon";
import TeamsIcon from "../../../../shared/icons/user/TeamsIcon";

type CreateModalKind =
  | "task"
  | "publication"
  | "project"
  | "specialty"
  | "area"
  | "team"
  | null;

type CreateItem = {
  id: Exclude<CreateModalKind, null>;
  label: string;
  Icon: (props: IconProps) => ReactElement;
  iconClass: string;
  disabled: boolean;
  onSelect: () => void;
  shortcut?: string;
  key?: string;
};

export function useSidebarCreate(canManage: boolean) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<CreateModalKind>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { activeProject, actions: homeActions } = useHomeNav(pathname);
  const { project } = useProject(activeProject?.id ?? 0);
  const { catalogs } = useProjectCatalogs();
  const publicationOptions = usePublicationOptions(canManage).data;
  const { data: areas = [] } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    select: (data) => (Array.isArray(data) ? data : []),
  });

  const areaMutation = useMutation({
    mutationFn: (data: AreaWriteData) => createArea(data),
    onSuccess: async (_, data) => {
      setModal(null);
      addToast({
        icon: "success",
        title: "Área creada",
        message: `Área "${data.name}" creada.`,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["areas"] }),
        queryClient.invalidateQueries({ queryKey: ["projects"] }),
      ]);
    },
    onError: (error) => {
      addToast({
        icon: "error",
        title: "No se pudo crear el área",
        message: errorText(error),
      });
    },
  });

  const specialtyMutation = useMutation({
    mutationFn: (data: SpecialtyWriteData) => createSpecialty(data),
    onSuccess: async (_, data) => {
      setModal(null);
      addToast({
        icon: "success",
        title: "Especialidad creada",
        message: `"${data.name}" registrada.`,
      });
      await queryClient.invalidateQueries({ queryKey: ["specialties"] });
    },
    onError: (error) => {
      addToast({
        icon: "error",
        title: "No se pudo crear la especialidad",
        message: errorText(error),
      });
    },
  });

  const teamMutation = useMutation({
    mutationFn: (data: TeamWriteData) => createTeam(data),
    onSuccess: async (_, data) => {
      setModal(null);
      addToast({
        icon: "success",
        title: "Equipo creado",
        message: `Equipo "${data.name}" creado.`,
      });
      await queryClient.invalidateQueries({ queryKey: ["teams"] });
    },
    onError: (error) => {
      addToast({
        icon: "error",
        title: "No se pudo crear el equipo",
        message: errorText(error),
      });
    },
  });

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menu = menuRef.current;
    menu.style.left = `${Math.min(rect.right + 8, window.innerWidth - menu.offsetWidth - 8)}px`;
    menu.style.top = `${Math.max(8, Math.min(rect.top, window.innerHeight - menu.offsetHeight - 8))}px`;
  }, [open, search]);

  useEffect(() => {
    if (!open) return;
    function handleMouseDown(event: MouseEvent) {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [open]);

  const query = search.trim().toLocaleLowerCase("es");
  const createItems: CreateItem[] = useMemo(
    () => [
      {
        id: "task",
        label: "Nueva tarea",
        Icon: EditIcon,
        iconClass: "text-violet-500",
        disabled: !activeProject || !project,
        onSelect: () => setModal("task"),
        key: "t",
        shortcut: "Alt + T",
      },
      {
        id: "project",
        label: "Crear proyecto",
        Icon: FolderIcon,
        iconClass: "text-sky-500",
        disabled: !canManage,
        onSelect: () => setModal("project"),
        key: "p",
        shortcut: "Alt + P",
      },
      {
        id: "specialty",
        label: "Crear especialidad",
        Icon: FileIcon,
        iconClass: "text-indigo-500",
        disabled: !canManage,
        onSelect: () => setModal("specialty"),
      },
      {
        id: "area",
        label: "Crear área",
        Icon: BuildingIcon,
        iconClass: "text-amber-500",
        disabled: !canManage,
        onSelect: () => setModal("area"),
      },
      {
        id: "team",
        label: "Crear equipo",
        Icon: TeamsIcon,
        iconClass: "text-emerald-500",
        disabled: !canManage,
        onSelect: () => setModal("team"),
      },
      {
        id: "publication",
        label: "Crear publicación",
        Icon: PublicationIcon,
        iconClass: "text-rose-500",
        disabled: !activeProject || !canManage || !publicationOptions,
        onSelect: () => setModal("publication"),
      },
    ],
    [activeProject, project, canManage, publicationOptions],
  );
  const items = createItems.filter(
    (item) => !query || item.label.toLocaleLowerCase("es").includes(query),
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      )
        return;
      const item = createItems.find(
        (candidate) => candidate.key === event.key.toLowerCase(),
      );
      if (!item || item.disabled) return;
      event.preventDefault();
      setOpen(false);
      item.onSelect();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [createItems]);

  return {
    open,
    toggle: () => setOpen((prev) => !prev),
    close: () => setOpen(false),
    search,
    setSearch,
    triggerRef,
    menuRef,
    items,
    modal,
    closeModal: () => setModal(null),
    activeProject,
    project,
    catalogs,
    publicationOptions,
    areas,
    homeActions,
    saveArea: (data: AreaWriteData) => areaMutation.mutate(data),
    saveSpecialty: (data: SpecialtyWriteData) => specialtyMutation.mutate(data),
    saveTeam: (data: TeamWriteData) => teamMutation.mutate(data),
    submitting:
      areaMutation.isPending || specialtyMutation.isPending || teamMutation.isPending,
  };
}
