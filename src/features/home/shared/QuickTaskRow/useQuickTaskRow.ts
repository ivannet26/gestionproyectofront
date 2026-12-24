import { useEffect, useRef, useState } from "react";
import { calendarProblem } from "../../utils/useTaskCalendarEdit";
import { errorText } from "../../../../core/api/httpClient";
import { apiFieldErrors } from "../../utils/formErrors";
import type { FieldErrors } from "../../utils/formErrors";
import { createTask } from "../../../../core/services/taskService";
import type {
  Label,
  Project,
  ProjectTaskState,
  Task,
} from "../../../../core/interfaces/task.interface";
import { labelSelection } from "../../utils/labelSelection";
import { useToast } from "../../../../hooks/useToast";

const fields = {
  name: "task-name",
  due_date: "task-due",
  priority: "task-priority",
  responsible_id: "task-responsible",
  responsible_ids: "task-responsible",
  labels: "task-labels",
  requirement_ids: "task-labels",
  specialty_ids: "task-labels",
  retained_label_ids: "task-labels",
};

export function useQuickTaskRow(
  project: Project,
  groupCode: string | undefined,
  onCreated: (task: Task) => void,
  onDetachedCreated?: (task: Task) => void,
  parent?: Task,
  fixedState?: ProjectTaskState,
) {
  const { addToast } = useToast();
  const [name, setName] = useState("");
  const [responsible, setResponsible] = useState<number[]>([]);
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<number | null>(null);
  const [labels, setLabels] = useState<Label[]>([]);
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const pending = useRef(false);
  const ambiguous = useRef(false);
  const active = useRef(false);
  const states = project.task_states.states;
  const state =
    fixedState ??
    (groupCode
      ? states.find((s) => s.code === groupCode || s.name === groupCode)
      : undefined) ??
    states.find(
      (s) =>
        s.category === "NO_INICIADO" ||
        s.category === "not_started" ||
        (!s.category && s.code === "PENDIENTE"),
    );

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  async function save() {
    if (pending.current || ambiguous.current || !active.current) return false;
    if (!name.trim()) {
      const message = "Indica el nombre de la tarea.";
      setErrors({ "task-name": message });
      addToast({ icon: "alert", title: message });
      return false;
    }
    if (!state) {
      const message = "No hay un estado disponible para crear la tarea.";
      setError(message);
      addToast({ icon: "error", title: "No se pudo crear la tarea", message });
      return false;
    }
    const today = new Date().toLocaleDateString("en-CA");
    const min = [today, project.start_date ?? "", parent?.start_date ?? ""]
      .sort()
      .at(-1)!;
    const max = parent?.due_date ?? project.end_date ?? "";
    if (max && min > max) {
      const message = "El periodo del proyecto no admite nuevas tareas.";
      setError(message);
      addToast({ icon: "error", title: "No se pudo crear la tarea", message });
      return false;
    }
    if (dueDate && (dueDate < min || (max && dueDate > max))) {
      const message = "La fecha límite debe quedar dentro del periodo permitido.";
      setErrors({ "task-due": message });
      addToast({ icon: "error", title: "Fecha no válida", message });
      return false;
    }
    pending.current = true;
    setBusy(true);
    setErrors({});
    setError("");
    try {
      const numericCode = Number(state.code);
      const estadoId =
        state.id ??
        (Number.isFinite(numericCode) && numericCode > 0 ? numericCode : undefined);
      const saved = await createTask(project.id, {
        name: name.trim(),
        ...(estadoId ? { estado_id: estadoId } : { state_code: state.code }),
        parent_id: parent?.id ?? null,
        reason: "",
        priority,
        start_date: min,
        due_date: dueDate || null,
        ...labelSelection(labels),
        ...(project.permissions.manage ? { responsible_ids: responsible } : {}),
      });
      if (!active.current) {
        onDetachedCreated?.(saved);
        return false;
      }
      onCreated(saved);
      setUncertain(false);
      return true;
    } catch (failure) {
      if (active.current) {
        const fieldErrors = apiFieldErrors(failure, fields);
        setErrors(fieldErrors);
        if (calendarProblem(failure) === "ambiguous") {
          ambiguous.current = true;
          setUncertain(true);
          const message =
            "No se pudo confirmar la creación. Conserva el borrador y consulta las tareas.";
          setError(message);
          addToast({ icon: "alert", title: "Creación sin confirmar", message });
        } else {
          const message = fieldErrors["task-name"] ?? fieldErrors["task-due"] ?? errorText(failure);
          setError(message);
          addToast({ icon: "error", title: "No se pudo crear la tarea", message });
        }
      }
      return false;
    } finally {
      pending.current = false;
      if (active.current) setBusy(false);
    }
  }

  return {
    name,
    setName,
    responsible,
    setResponsible,
    dueDate,
    setDueDate,
    priority,
    setPriority,
    labels,
    setLabels,
    busy,
    uncertain,
    errors,
    error,
    state,
    save,
  };
}
