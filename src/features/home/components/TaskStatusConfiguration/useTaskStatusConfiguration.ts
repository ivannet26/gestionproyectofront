import { useEffect, useMemo, useState } from "react";
import { ApiError, errorText } from "../../../../core/api/httpClient";
import type {
  CategoriaEstado,
  ProyectoEstado,
} from "../../../../core/interfaces/project.interface";
import type { Project } from "../../../../core/interfaces/task.interface";
import {
  getProyectoEstados,
  replaceProyectoEstados,
} from "../../../../core/services/proyectoEstadoService";
import { useToast } from "../../../../hooks/useToast";

export interface AffectedStatus {
  id: number;
  nombre: string;
  categoria: CategoriaEstado;
  task_count: number;
}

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

export interface StatusTemplateOption {
  id: string;
  name: string;
  description: string;
  states: Omit<DraftState, "key" | "taskCount">[];
}

export const categories: { value: CategoriaEstado; label: string }[] = [
  { value: "NO_INICIADO", label: "Por iniciar" },
  { value: "ACTIVO", label: "Activo" },
  { value: "CERRADO", label: "Cerrado" },
];

export const colorPalette = [
  { name: "Gris claro", value: "#A6A6A6" },
  { name: "Gris oscuro", value: "#7F7F7F" },
  { name: "Violeta", value: "#6747F1" },
  { name: "Azul", value: "#3F64DD" },
  { name: "Celeste", value: "#0091FF" },
  { name: "Verde", value: "#30A56B" },
  { name: "Amarillo", value: "#FFC53E" },
  { name: "Naranja", value: "#F86809" },
  { name: "Rojo", value: "#E6484E" },
  { name: "Rosa", value: "#E93C82" },
  { name: "Morado", value: "#AB49BA" },
  { name: "Marrón", value: "#A28072" },
];

const defaultIconByCategory: Record<CategoriaEstado, string> = {
  NO_INICIADO: "circle-dashed",
  ACTIVO: "circle-half",
  CERRADO: "check",
};

const defaultColorByCategory: Record<CategoriaEstado, string> = {
  NO_INICIADO: "#7F7F7F",
  ACTIVO: "#0091FF",
  CERRADO: "#30A56B",
};

export const templates: StatusTemplateOption[] = [
  {
    id: "custom",
    name: "Personalizado",
    description: "Define manualmente los estados del proyecto.",
    states: [],
  },
  {
    id: "estandar",
    name: "Estándar",
    description: "Flujo básico de 3 estados.",
    states: [
      { nombre: "Pendiente", categoria: "NO_INICIADO", color: "#7F7F7F", icono: "circle-dashed", orden: 1 },
      { nombre: "En proceso", categoria: "ACTIVO", color: "#0091FF", icono: "circle-half", orden: 2 },
      { nombre: "Completado", categoria: "CERRADO", color: "#30A56B", icono: "check", orden: 3 },
    ],
  },
  {
    id: "kanban",
    name: "Kanban",
    description: "Incluye seguimiento y bloqueo.",
    states: [
      { nombre: "Por iniciar", categoria: "NO_INICIADO", color: "#7F7F7F", icono: "circle-dashed", orden: 1 },
      { nombre: "En curso", categoria: "ACTIVO", color: "#0091FF", icono: "circle-half", orden: 2 },
      { nombre: "Bloqueado", categoria: "ACTIVO", color: "#E6484E", icono: "alert-circle", orden: 3 },
      { nombre: "Terminado", categoria: "CERRADO", color: "#30A56B", icono: "check", orden: 4 },
    ],
  },
  {
    id: "scrum",
    name: "Scrum",
    description: "Backlog, desarrollo y revisión.",
    states: [
      { nombre: "Backlog", categoria: "NO_INICIADO", color: "#7F7F7F", icono: "circle-dashed", orden: 1 },
      { nombre: "Por hacer", categoria: "NO_INICIADO", color: "#A6A6A6", icono: "circle-dot", orden: 2 },
      { nombre: "En desarrollo", categoria: "ACTIVO", color: "#0091FF", icono: "circle-half", orden: 3 },
      { nombre: "En revisión", categoria: "ACTIVO", color: "#AB49BA", icono: "search", orden: 4 },
      { nombre: "Completado", categoria: "CERRADO", color: "#30A56B", icono: "check", orden: 5 },
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    description: "Desde ideas hasta publicación.",
    states: [
      { nombre: "Ideas", categoria: "NO_INICIADO", color: "#7F7F7F", icono: "circle-dashed", orden: 1 },
      { nombre: "Planificado", categoria: "NO_INICIADO", color: "#A6A6A6", icono: "calendar", orden: 2 },
      { nombre: "En redacción", categoria: "ACTIVO", color: "#0091FF", icono: "edit", orden: 3 },
      { nombre: "En aprobación", categoria: "ACTIVO", color: "#FFC53E", icono: "search", orden: 4 },
      { nombre: "Publicado", categoria: "CERRADO", color: "#30A56B", icono: "check", orden: 5 },
    ],
  },
];

function createKey(): string {
  return `draft-${Math.random().toString(36).slice(2, 10)}`;
}

function toDraft(states: ProyectoEstado[]): DraftState[] {
  return states.map((state, index) => ({
    key: `id-${state.id}`,
    id: state.id,
    nombre: state.nombre,
    categoria: state.categoria,
    color: state.color,
    icono: state.icono,
    orden: state.orden || index + 1,
    taskCount: state.task_count ?? 0,
  }));
}

function detectTemplateId(states: ProyectoEstado[]): string {
  const signature = states
    .map((item) => `${item.nombre.trim().toLocaleLowerCase("es")}:${item.categoria}`)
    .join("|");
  for (const template of templates) {
    if (template.id === "custom") continue;
    const candidate = template.states
      .map((item) => `${item.nombre.trim().toLocaleLowerCase("es")}:${item.categoria}`)
      .join("|");
    if (signature === candidate) return template.id;
  }
  return "custom";
}

function suggestReplacementKey(
  oldState: ProyectoEstado,
  nextDraft: DraftState[],
): string {
  const sameCategory = nextDraft.find((item) => item.categoria === oldState.categoria);
  return (sameCategory ?? nextDraft[0])?.key ?? "";
}

export function useTaskStatusConfiguration(
  project: Project | undefined,
  onClose: () => void,
  onConfigured?: (estados: ProyectoEstado[]) => void,
) {
  const projectId = Number(project?.id);
  const { addToast } = useToast();
  const [source, setSource] = useState<ProyectoEstado[]>([]);
  const [draft, setDraft] = useState<DraftState[]>([]);
  const [loadedProjectId, setLoadedProjectId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [templateId, setTemplateId] = useState("custom");
  const [adding, setAdding] = useState<CategoriaEstado | null>(null);
  const [addingName, setAddingName] = useState("");
  const [replacements, setReplacements] = useState<Record<string, string>>({});
  const loading =
    Number.isFinite(projectId) && projectId > 0 && loadedProjectId !== projectId;

  useEffect(() => {
    if (!Number.isFinite(projectId) || projectId <= 0) return;
    let active = true;
    void getProyectoEstados(projectId)
      .then((data) => {
        if (!active) return;
        const items = [...data].sort((a, b) => a.orden - b.orden || a.id - b.id);
        setSource(items);
        setDraft(toDraft(items));
        setTemplateId(detectTemplateId(items));
        setReplacements({});
      })
      .catch((failure) => {
        if (!active) return;
        addToast({
          icon: "error",
          title:
            failure instanceof ApiError && failure.title
              ? failure.title
              : "No se pudieron cargar los estados",
          message: errorText(failure),
        });
      })
      .finally(() => {
        if (active) setLoadedProjectId(projectId);
      });
    return () => {
      active = false;
    };
  }, [projectId, addToast]);

  const grouped = useMemo(
    () =>
      categories.map((category) => ({
        ...category,
        items: draft
          .filter((state) => state.categoria === category.value)
          .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, "es")),
      })),
    [draft],
  );

  const removedWithTasks = useMemo<AffectedStatus[]>(() => {
    const keptIds = new Set(
      draft.flatMap((state) => (state.id !== undefined ? [state.id] : [])),
    );
    return source
      .filter((state) => !keptIds.has(state.id) && (state.task_count ?? 0) > 0)
      .map((state) => ({
        id: state.id,
        nombre: state.nombre,
        categoria: state.categoria,
        task_count: state.task_count ?? 0,
      }));
  }, [source, draft]);

  const missingReassignments = useMemo(
    () =>
      removedWithTasks.some((item) => {
        const targetKey = replacements[String(item.id)];
        return !targetKey || !draft.some((candidate) => candidate.key === targetKey);
      }),
    [removedWithTasks, replacements, draft],
  );

  function syncReplacements(nextDraft: DraftState[], currentMap: Record<string, string>) {
    const keptIds = new Set(
      nextDraft.flatMap((state) => (state.id !== undefined ? [state.id] : [])),
    );
    const validKeys = new Set(nextDraft.map((state) => state.key));
    const next: Record<string, string> = {};
    for (const oldState of source) {
      if (keptIds.has(oldState.id) || (oldState.task_count ?? 0) === 0) continue;
      const existingTarget = currentMap[String(oldState.id)];
      next[String(oldState.id)] =
        existingTarget && validKeys.has(existingTarget)
          ? existingTarget
          : suggestReplacementKey(oldState, nextDraft);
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
    const template = templates.find((item) => item.id === id);
    if (!template) return;
    const sourceByName = new Map(
      source.map((state) => [state.nombre.trim().toLocaleLowerCase("es"), state]),
    );
    const nextDraft: DraftState[] = template.states.map((state, index) => {
      const matched = sourceByName.get(state.nombre.trim().toLocaleLowerCase("es"));
      if (matched) {
        return {
          key: `id-${matched.id}`,
          id: matched.id,
          nombre: state.nombre,
          categoria: state.categoria,
          color: matched.color || state.color,
          icono: matched.icono || state.icono,
          orden: index + 1,
          taskCount: matched.task_count ?? 0,
        };
      }
      return {
        ...state,
        key: createKey(),
        orden: index + 1,
        taskCount: 0,
      };
    });
    setDraft(nextDraft);
    syncReplacements(nextDraft, replacements);
  }

  function updateReplacement(oldEstadoId: number, targetKey: string) {
    setReplacements((current) => ({
      ...current,
      [String(oldEstadoId)]: targetKey,
    }));
  }

  function openAdd(category: CategoriaEstado) {
    setAdding(category);
    setAddingName("");
  }

  function closeAdd() {
    setAdding(null);
    setAddingName("");
  }

  function updateName(stateKey: string, nombre: string) {
    setTemplateId("custom");
    setDraft((items) =>
      items.map((item) => (item.key === stateKey ? { ...item, nombre } : item)),
    );
  }

  function updateColor(stateKey: string, color: string) {
    setTemplateId("custom");
    setDraft((items) =>
      items.map((item) => (item.key === stateKey ? { ...item, color } : item)),
    );
  }

  function addState(category: CategoriaEstado) {
    const nombre = addingName.trim();
    if (!nombre) return;
    if (nombre.length > 60) {
      addToast({
        icon: "alert",
        title: "Nombre demasiado largo",
        message: "El nombre del estado admite hasta 60 caracteres.",
      });
      return;
    }
    if (
      draft.some(
        (item) => item.nombre.trim().toLocaleLowerCase("es") === nombre.toLocaleLowerCase("es"),
      )
    ) {
      addToast({
        icon: "alert",
        title: "Estado duplicado",
        message: `Ya existe un estado llamado «${nombre}».`,
      });
      return;
    }
    const maxOrder = draft.reduce((acc, item) => Math.max(acc, item.orden), 0);
    const nextDraft: DraftState[] = [
      ...draft,
      {
        key: createKey(),
        nombre,
        categoria: category,
        color: defaultColorByCategory[category],
        icono: defaultIconByCategory[category],
        orden: maxOrder + 1,
        taskCount: 0,
      },
    ];
    setTemplateId("custom");
    setDraft(nextDraft);
    syncReplacements(nextDraft, replacements);
    setAddingName("");
    setAdding(null);
  }

  function removeState(stateKey: string) {
    const target = draft.find((item) => item.key === stateKey);
    if (!target) return;
    const sameCategoryCount = draft.filter(
      (item) => item.categoria === target.categoria,
    ).length;
    if (sameCategoryCount <= 1) {
      addToast({
        icon: "alert",
        title: "Categoría requerida",
        message: "Conserva al menos un estado en cada categoría.",
      });
      return;
    }
    const nextDraft = draft.filter((item) => item.key !== stateKey);
    setTemplateId("custom");
    setDraft(nextDraft);
    syncReplacements(nextDraft, replacements);
  }

  async function save() {
    if (!Number.isFinite(projectId) || projectId <= 0 || busy || loading) return;
    const clean = draft.map((state, index) => ({
      ...state,
      nombre: state.nombre.trim(),
      orden: index + 1,
    }));
    if (clean.some((state) => !state.nombre)) {
      addToast({
        icon: "alert",
        title: "Nombre requerido",
        message: "Todos los estados deben tener un nombre.",
      });
      return;
    }
    if (clean.some((state) => state.nombre.length > 60)) {
      addToast({
        icon: "alert",
        title: "Nombre demasiado largo",
        message: "Cada estado admite hasta 60 caracteres.",
      });
      return;
    }
    const uniqueNames = new Set(clean.map((item) => item.nombre.toLocaleLowerCase("es")));
    if (uniqueNames.size !== clean.length) {
      addToast({
        icon: "alert",
        title: "Estados duplicados",
        message: "No se permiten nombres de estado repetidos.",
      });
      return;
    }
    if (missingReassignments) {
      addToast({
        icon: "alert",
        title: "Reasignación requerida",
        message: "Selecciona a qué estado mover las tareas antes de guardar.",
      });
      return;
    }

    const ordered = categories.flatMap((category) =>
      clean.filter((item) => item.categoria === category.value),
    );
    const statesPayload = ordered.map((state, index) => ({
      ...(state.id !== undefined ? { id: state.id } : {}),
      client_key: state.key,
      nombre: state.nombre,
      categoria: state.categoria,
      color: state.color,
      icono: state.icono,
      orden: index + 1,
    }));

    const replacementPayload: Record<string, string> = {};
    for (const item of removedWithTasks) {
      const targetKey = replacements[String(item.id)];
      const targetState = ordered.find((candidate) => candidate.key === targetKey);
      if (targetState) {
        replacementPayload[String(item.id)] =
          targetState.id !== undefined ? String(targetState.id) : targetState.key;
      }
    }

    setBusy(true);
    try {
      const updated = await replaceProyectoEstados(projectId, {
        states: statesPayload,
        replacements: replacementPayload,
      });
      addToast({
        icon: "success",
        title: "Estados guardados",
        message: "La configuración del proyecto se actualizó.",
      });
      onConfigured?.(updated);
      onClose();
    } catch (failure) {
      addToast({
        icon: "error",
        title:
          failure instanceof ApiError && failure.title
            ? failure.title
            : "No se pudieron guardar los cambios",
        message: errorText(failure),
      });
    } finally {
      setBusy(false);
    }
  }

  return {
    draft,
    grouped,
    loading,
    busy,
    templateId,
    adding,
    addingName,
    setAddingName,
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
