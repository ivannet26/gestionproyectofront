import { useRef, useState, type FormEvent } from "react";
import { errorText } from "../../../../../core/api/httpClient";
import { useToast } from "../../../../../hooks/useToast";
import { taskAssignees } from "../../../utils/taskAssignees";
import { labelSelection } from "../../../utils/labelSelection";
import type {
  CreateTaskPayload,
  EditTaskPayload,
  Label,
  Project,
  ProjectTaskConfiguration,
  Task,
} from "../../../../../core/interfaces/task.interface";
import type { ProjectCatalogs } from "../../../../../core/interfaces/project.interface";

export type TaskFormOperation =
  | { task: Task; onSubmit: (data: EditTaskPayload) => Promise<void> }
  | { task?: undefined; onSubmit: (data: CreateTaskPayload) => Promise<void> };

type UseTaskFormParams = TaskFormOperation & {
  project: Project;
  catalogs: ProjectCatalogs;
  parent?: Task;
  initialState?: string;
  onConfigured: (configuration: ProjectTaskConfiguration) => void;
  onCheckCreation?: () => Promise<unknown>;
};

function taskCreationStart(
  projectStart?: string | null,
  parentStart?: string | null,
) {
  const today = new Date().toLocaleDateString("en-CA");
  return [today, projectStart ?? "", parentStart ?? ""].sort().at(-1)!;
}

export function useTaskForm({
  project,
  catalogs,
  parent,
  initialState,
  task,
  onSubmit,
  onConfigured,
  onCheckCreation,
}: UseTaskFormParams) {
  const estados = [...(project.estados ?? [])].sort(
    (a, b) => a.orden - b.orden || a.id - b.id,
  );
  const [name, setName] = useState(task?.name ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [stateCode, setStateCode] = useState(
    initialState ??
      String(
        estados.find((state) => state.categoria === "NO_INICIADO")?.id ??
          estados[0]?.id ??
          "",
      ),
  );
  const [priority, setPriority] = useState<number | null>(
    task ? task.priority : 3,
  );
  const creationMin = taskCreationStart(project.start_date, parent?.start_date);
  const [dueDate, setDueDate] = useState(() => {
    if (task) return task.due_date ?? "";
    const value = parent?.due_date ?? project.end_date ?? "";
    return value && value < creationMin ? "" : value;
  });
  const [startDate, setStartDate] = useState(task?.start_date ?? creationMin);
  const [responsible, setResponsible] = useState<number[]>(() =>
    task ? taskAssignees(task).map((person) => person.id) : [],
  );
  const [labels, setLabels] = useState<Label[]>(task?.labels ?? []);
  const [configuring, setConfiguring] = useState(false);
  const [uncertainCreation, setUncertainCreation] = useState(false);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const checking = useRef(false);
  const { addToast } = useToast();
  const canAssign =
    project.permissions.assign_tasks && (!task || task.permissions.assign);
  const canConfigure =
    project.permissions.manage && project.task_states.can_configure;
  const lastDate = parent?.due_date ?? project.end_date;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || uncertainCreation) return;
    const invalid: Record<string, string> = {};
    if (!name.trim()) invalid["task-name"] = "Indica el nombre de la tarea.";
    if (!task && startDate && startDate < creationMin)
      invalid["task-start"] = "Las tareas nuevas deben iniciar hoy o después.";
    if (!task && dueDate && dueDate < creationMin)
      invalid["task-due"] =
        "La fecha límite de una tarea nueva no puede preceder a hoy.";
    if (
      startDate &&
      ((project.start_date && startDate < project.start_date) ||
        (lastDate && startDate > lastDate))
    )
      invalid["task-start"] =
        "El inicio debe quedar dentro del periodo permitido.";
    if (
      dueDate &&
      ((startDate && dueDate < startDate) || (lastDate && dueDate > lastDate))
    )
      invalid["task-due"] =
        "La fecha límite debe quedar dentro del periodo permitido.";
    if (
      priority !== null &&
      !catalogs.priorities.some((p) => p.code === priority)
    )
      invalid["task-priority"] = "Selecciona una prioridad del catálogo.";
    if (Object.keys(invalid).length > 0) {
      addToast({
        icon: "alert",
        title: "Revisa el formulario",
        message: Object.values(invalid).join("  "),
      });
      return;
    }

    const payload: EditTaskPayload = {
      name: name.trim(),
      ...(!task || project.permissions.manage
        ? { description: description.trim() }
        : {}),
      priority,
      due_date: dueDate || null,
      start_date: startDate,
      ...labelSelection(labels),
      ...(canAssign && (task || responsible.length > 0)
        ? { responsible_ids: responsible.map(Number) }
        : {}),
    };
    setBusy(true);
    submitting.current = true;
    try {
      if (task) await onSubmit(payload);
      else {
        const estadoId = Number(stateCode);
        const estado = estados.find((item) => item.id === estadoId);
        await onSubmit({
          ...payload,
          estado_id: Number.isFinite(estadoId) ? estadoId : undefined,
          state_code: estado?.nombre,
          parent_id: parent?.id ?? null,
        });
      }
    } catch (failure) {
      const status = (failure as { status?: number } | null)?.status;
      if (!task && (status === 503 || status === 0 || status === undefined))
        setUncertainCreation(true);
      addToast({
        icon: "error",
        title: "No se pudo guardar la tarea",
        message: errorText(failure) || "No se pudo guardar la tarea.",
      });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  function configured(configuration: ProjectTaskConfiguration) {
    onConfigured(configuration);
  }

  async function handleCheckCreation() {
    if (!onCheckCreation || checking.current) return;
    checking.current = true;
    try {
      await onCheckCreation();
    } finally {
      checking.current = false;
    }
  }

  return {
    reason: "",
    reasonRequired: false,
    setReason: () => undefined,
    name,
    setName,
    description,
    setDescription,
    stateCode,
    setStateCode,
    priority,
    setPriority,
    dueDate,
    setDueDate,
    startDate,
    setStartDate,
    responsible,
    setResponsible,
    labels,
    setLabels,
    configuring,
    setConfiguring,
    uncertainCreation,
    busy,
    canAssign,
    canConfigure,
    creationMin,
    submit,
    configured,
    handleCheckCreation,
  };
}
