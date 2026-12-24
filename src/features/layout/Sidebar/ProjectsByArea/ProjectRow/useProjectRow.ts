import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { projectPath } from "../../../../../routes";
import { errorText } from "../../../../../core/api/httpClient";
import {
  deleteProject,
  updateProject,
} from "../../../../../core/services/projectService";
import { useToast } from "../../../../../hooks/useToast";
import type {
  ProjectArea,
  ProjectSummary,
} from "../../../../../core/interfaces/project.interface";
import type { Project } from "../../../../../core/interfaces/task.interface";

export interface ProjectRowState {
  menuId: number | null;
  setMenuId: (id: number | null) => void;
  canRename: boolean;
  renamingId: number | null;
  rename: (projectId: number | null) => void;
  favorite: (project: ProjectSummary) => void;
  areas: ProjectArea[];
}

export function useProjectRow(
  project: ProjectSummary,
  currentPath: string,
  state: ProjectRowState,
) {
  const open = state.menuId === project.id;
  const renaming = state.renamingId === project.id;
  const path = projectPath(project.id);
  const active = currentPath === path || currentPath.startsWith(`${path}/`);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const moveTriggerRef = useRef<HTMLButtonElement>(null);
  const subMenuRef = useRef<HTMLDivElement>(null);
  const closeMoveTimerRef = useRef<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [sharing, setSharing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [moving, setMoving] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const canDelete =
    project.sidebar_assigned &&
    (project.permissions.manage ||
      project.worker_edit ||
      project.worker_create ||
      project.worker_state);

  const { setMenuId, rename } = state;
  const clearMoveTimer = useCallback(() => {
    if (closeMoveTimerRef.current !== null) {
      window.clearTimeout(closeMoveTimerRef.current);
      closeMoveTimerRef.current = null;
    }
  }, []);

  const close = useCallback(() => {
    clearMoveTimer();
    setMoveOpen(false);
    setMenuId(null);
    rename(null);
  }, [clearMoveTimer, setMenuId, rename]);

  const openMoveMenu = useCallback(() => {
    clearMoveTimer();
    setMoveOpen(true);
  }, [clearMoveTimer]);

  const scheduleCloseMoveMenu = useCallback(() => {
    clearMoveTimer();
    closeMoveTimerRef.current = window.setTimeout(() => {
      setMoveOpen(false);
    }, 120);
  }, [clearMoveTimer]);

  useEffect(() => clearMoveTimer, [clearMoveTimer]);

  useEffect(() => {
    if (!open) return;
    function handleMouseDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        menuRef.current?.contains(target) ||
        subMenuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      )
        return;
      close();
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [open, close]);

  function requestDelete() {
    close();
    if (!canDelete) {
      addToast({
        icon: "alert",
        title: "No puedes eliminar este proyecto",
        message: "Solo puedes eliminar proyectos a los que perteneces y con permiso de edición.",
      });
      return;
    }
    setConfirmingDelete(true);
  }

  async function remove() {
    if (deleting) return;
    if (!canDelete) {
      addToast({
        icon: "alert",
        title: "No puedes eliminar este proyecto",
        message: "Solo puedes eliminar proyectos a los que perteneces y con permiso de edición.",
      });
      return;
    }
    setDeleting(true);
    try {
      await deleteProject(project.id);
      setConfirmingDelete(false);
      close();
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      void queryClient.invalidateQueries({ queryKey: ["project-areas"] });
      if (location.pathname.startsWith(path)) void navigate("/");
      addToast({ icon: "success", title: "Proyecto eliminado" });
    } catch (error) {
      addToast({
        icon: "error",
        title: "No se pudo eliminar el proyecto",
        message: errorText(error),
      });
      setDeleting(false);
    }
  }

  async function saveName(value: string) {
    const name = value.trim();
    if (!name || name === project.name.trim()) return;
    try {
      await updateProject(project.id, { name });
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      void queryClient.invalidateQueries({ queryKey: ["project", project.id] });
    } catch (error) {
      addToast({
        icon: "error",
        title: "No se pudo actualizar el proyecto",
        message: errorText(error),
      });
    }
  }

  async function copyLink() {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard?.writeText(url);
      addToast({ icon: "success", title: "Enlace copiado" });
    } catch {
      addToast({ icon: "error", title: "No se pudo copiar el enlace" });
    } finally {
      close();
    }
  }

  async function moveToArea(area: ProjectArea) {
    if (moving || project.areas.some((current) => current.id === area.id))
      return;
    close();
    setMoving(true);
    try {
      const updated = await updateProject(project.id, { area_ids: [area.id] });
      queryClient.setQueryData<Project | null>(
        ["project", project.id],
        (prev) => (prev ? { ...prev, ...updated } : updated),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["projects"] }),
        queryClient.invalidateQueries({ queryKey: ["project", project.id] }),
        queryClient.invalidateQueries({ queryKey: ["project-areas"] }),
      ]);
      addToast({
        icon: "success",
        title: "Proyecto movido",
        message: `Se movió "${project.name}" a ${area.name}.`,
      });
    } catch (error) {
      addToast({
        icon: "error",
        title: "No se pudo mover el proyecto",
        message: errorText(error),
      });
    } finally {
      setMoving(false);
    }
  }

  return {
    open,
    renaming,
    active,
    path,
    triggerRef,
    menuRef,
    moveTriggerRef,
    subMenuRef,
    moveOpen,
    openMoveMenu,
    scheduleCloseMoveMenu,
    close,
    deleting,
    remove,
    requestDelete,
    saveName,
    copyLink,
    moveToArea,
    sharing,
    setSharing,
    confirmingDelete,
    setConfirmingDelete,
  };
}
