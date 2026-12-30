import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, errorText } from "../../../../core/api/httpClient";
import type { CategoriaEstado, ProyectoEstado } from "../../../../core/interfaces/project.interface";
import type { Project } from "../../../../core/interfaces/task.interface";
import { getProyectoEstados, replaceProyectoEstados } from "../../../../core/services/proyectoEstadoService";
import { useToast } from "../../../../hooks/useToast";
import { normalizeStateName } from "../../../../utils/stateName";
import { CATEGORIES, DEFAULT_COLOR, DEFAULT_ICON, STATUS_TEMPLATES } from "./statusTemplates";

export type DraftState = {
  key: string;
  id?: number;
  nombre: string;
  categoria: CategoriaEstado;
  color: string;
  icono: string;
  orden: number;
  taskCount: number;
};

type RemovedState = { id: number; nombre: string; task_count: number };

const keyOf = () => `d-${Math.random().toString(36).slice(2, 10)}`;
const nameKey = (v: string) => normalizeStateName(v).toLocaleLowerCase("es");

function toDraft(states: ProyectoEstado[]): DraftState[] {
  return states.map((s, i) => ({
    key: `id-${s.id}`,
    id: s.id,
    nombre: normalizeStateName(s.nombre),
    categoria: s.categoria,
    color: s.color,
    icono: s.icono,
    orden: s.orden || i + 1,
    taskCount: s.task_count ?? 0,
  }));
}

function detectTemplate(states: ProyectoEstado[]) {
  const sig = states.map((s) => `${nameKey(s.nombre)}:${s.categoria}`).join("|");
  const match = STATUS_TEMPLATES.find(
    (t) => t.id !== "custom" && t.states.map((s) => `${nameKey(s.nombre)}:${s.categoria}`).join("|") === sig,
  );
  return match?.id ?? "custom";
}

export function useStatusConfig(
  project: Project | undefined,
  onClose: () => void,
  onConfigured?: (estados: ProyectoEstado[]) => void,
) {
  const projectId = Number(project?.id);
  const enabled = Number.isFinite(projectId) && projectId > 0;
  const { addToast } = useToast();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["proyectoEstados", projectId],
    queryFn: () => getProyectoEstados(projectId),
    enabled,
    staleTime: 30_000,
  });

  const [source, setSource] = useState<ProyectoEstado[]>([]);
  const [draft, setDraft] = useState<DraftState[]>([]);
  const [templateId, setTemplateId] = useState("custom");
  const [adding, setAdding] = useState<CategoriaEstado | null>(null);
  const [addingName, setAddingNameRaw] = useState("");
  const [replacements, setReplacements] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!query.data) return;
    const items = [...query.data].sort((a, b) => a.orden - b.orden || a.id - b.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync server states into editable draft
    setSource(items);
    setDraft(toDraft(items));
    setTemplateId(detectTemplate(items));
    setReplacements({});
  }, [query.data]);

  const notified = useRef(false);
  useEffect(() => {
    if (notified.current || !query.error) return;
    notified.current = true;
    const err = query.error;
    addToast({
      icon: "error",
      title: err instanceof ApiError && err.title ? err.title : "No se pudieron cargar los estados",
      message: errorText(err),
    });
  }, [query.error, addToast]);

  const warn = (title: string, message: string) => addToast({ icon: "alert", title, message });

  const grouped = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        ...c,
        items: draft
          .filter((s) => s.categoria === c.value)
          .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, "es")),
      })),
    [draft],
  );

  const removedWithTasks = useMemo<RemovedState[]>(
    () => {
      const kept = new Set(draft.flatMap((s) => (s.id !== undefined ? [s.id] : [])));
      return source
        .filter((s) => !kept.has(s.id) && (s.task_count ?? 0) > 0)
        .map((s) => ({ id: s.id, nombre: normalizeStateName(s.nombre), task_count: s.task_count ?? 0 }));
    },
    [source, draft],
  );

  const missingReassignments = removedWithTasks.some((item) => {
    const target = replacements[String(item.id)];
    return !target || !draft.some((d) => d.key === target);
  });

  function syncReplacements(nextDraft: DraftState[], current: Record<string, string>) {
    const kept = new Set(nextDraft.flatMap((s) => (s.id !== undefined ? [s.id] : [])));
    const valid = new Set(nextDraft.map((s) => s.key));
    const next: Record<string, string> = {};
    for (const old of source) {
      if (kept.has(old.id) || (old.task_count ?? 0) === 0) continue;
      const prev = current[String(old.id)];
      const fallback = nextDraft.find((s) => s.categoria === old.categoria) ?? nextDraft[0];
      next[String(old.id)] = prev && valid.has(prev) ? prev : (fallback?.key ?? "");
    }
    setReplacements(next);
  }

  function applyTemplate(id: string) {
    setTemplateId(id);
    if (id === "custom") {
      setDraft(toDraft(source));
      setReplacements({});
      return;
    }
    const tpl = STATUS_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    const byName = new Map(source.map((s) => [nameKey(s.nombre), s]));
    const next = tpl.states.map((s, i) => {
      const match = byName.get(nameKey(s.nombre));
      if (match) {
        return {
          key: `id-${match.id}`,
          id: match.id,
          nombre: normalizeStateName(s.nombre),
          categoria: s.categoria,
          color: match.color || s.color,
          icono: match.icono || s.icono,
          orden: i + 1,
          taskCount: match.task_count ?? 0,
        };
      }
      return { ...s, nombre: normalizeStateName(s.nombre), key: keyOf(), orden: i + 1, taskCount: 0 };
    });
    setDraft(next);
    syncReplacements(next, replacements);
  }

  function updateReplacement(oldId: number, targetKey: string) {
    setReplacements((c) => ({ ...c, [String(oldId)]: targetKey }));
  }

  function openAdd(category: CategoriaEstado) {
    setAdding(category);
    setAddingNameRaw("");
  }

  function closeAdd() {
    setAdding(null);
    setAddingNameRaw("");
  }

  function updateName(stateKey: string, nombre: string) {
    setTemplateId("custom");
    setDraft((items) => items.map((s) => (s.key === stateKey ? { ...s, nombre } : s)));
  }

  function updateColor(stateKey: string, color: string) {
    setTemplateId("custom");
    setDraft((items) => items.map((s) => (s.key === stateKey ? { ...s, color } : s)));
  }

  function addState(category: CategoriaEstado) {
    const nombre = normalizeStateName(addingName);
    if (!nombre) return;
    if (nombre.length > 60) return warn("Nombre demasiado largo", "El nombre del estado admite hasta 60 caracteres.");
    if (draft.some((s) => nameKey(s.nombre) === nameKey(nombre))) {
      return warn("Estado duplicado", `Ya existe un estado llamado "${nombre}".`);
    }
    const maxOrder = draft.reduce((acc, s) => Math.max(acc, s.orden), 0);
    const next = [
      ...draft,
      { key: keyOf(), nombre, categoria: category, color: DEFAULT_COLOR[category], icono: DEFAULT_ICON[category], orden: maxOrder + 1, taskCount: 0 },
    ];
    setTemplateId("custom");
    setDraft(next);
    syncReplacements(next, replacements);
    setAddingNameRaw("");
    setAdding(null);
  }

  function removeState(stateKey: string) {
    const target = draft.find((s) => s.key === stateKey);
    if (!target) return;
    if (draft.filter((s) => s.categoria === target.categoria).length <= 1) {
      return warn("Categoria requerida", "Conserva al menos un estado en cada categoria.");
    }
    const next = draft.filter((s) => s.key !== stateKey);
    setTemplateId("custom");
    setDraft(next);
    syncReplacements(next, replacements);
  }

  const saveMutation = useMutation({
    mutationFn: (payload: Parameters<typeof replaceProyectoEstados>[1]) => replaceProyectoEstados(projectId, payload),
    onSuccess: (updated) => {
      qc.setQueryData(["proyectoEstados", projectId], updated);
      addToast({ icon: "success", title: "Estados guardados", message: "La configuracion del proyecto se actualizo." });
      onConfigured?.(updated);
      onClose();
    },
    onError: (err) => {
      addToast({
        icon: "error",
        title: err instanceof ApiError && err.title ? err.title : "No se pudieron guardar los cambios",
        message: errorText(err),
      });
    },
  });

  function save() {
    if (!enabled || saveMutation.isPending || query.isLoading) return;
    const clean = draft.map((s, i) => ({ ...s, nombre: normalizeStateName(s.nombre), orden: i + 1 }));
    if (clean.some((s) => !s.nombre)) return warn("Nombre requerido", "Todos los estados deben tener un nombre.");
    if (clean.some((s) => s.nombre.length > 60)) return warn("Nombre demasiado largo", "Cada estado admite hasta 60 caracteres.");
    if (new Set(clean.map((s) => nameKey(s.nombre))).size !== clean.length) {
      return warn("Estados duplicados", "No se permiten nombres de estado repetidos.");
    }
    if (missingReassignments) return warn("Reasignacion requerida", "Selecciona a que estado mover las tareas antes de guardar.");

    const ordered = CATEGORIES.flatMap((c) => clean.filter((s) => s.categoria === c.value));
    const states = ordered.map((s, i) => ({
      ...(s.id !== undefined ? { id: s.id } : {}),
      client_key: s.key,
      nombre: s.nombre,
      categoria: s.categoria,
      color: s.color,
      icono: s.icono,
      orden: i + 1,
    }));
    const replacementPayload: Record<string, string> = {};
    for (const item of removedWithTasks) {
      const target = ordered.find((c) => c.key === replacements[String(item.id)]);
      if (target) replacementPayload[String(item.id)] = target.id !== undefined ? String(target.id) : target.key;
    }

    saveMutation.mutate({ states, replacements: replacementPayload });
  }

  return {
    grouped,
    loading: query.isLoading,
    busy: saveMutation.isPending,
    templateId,
    adding,
    addingName,
    setAddingName: (v: string) => setAddingNameRaw(v),
    removedWithTasks,
    replacements,
    missingReassignments,
    applyTemplate,
    updateReplacement,
    openAdd,
    closeAdd,
    updateName,
    updateColor,
    addState,
    removeState,
    save,
  };
}

