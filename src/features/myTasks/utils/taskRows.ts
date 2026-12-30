import type { MyTaskRow, MyWorkTaskRow, TaskItem } from "../types";
import { formatFullDate } from "./format";

const categoryIcons: Record<string, string> = {
  not_started: "circle-minus",
  active: "circle-dot",
  done: "check",
  closed: "check",
};

function stateIcon(task: TaskItem): string | null {
  return (
    task.state_tema?.icono ?? categoryIcons[task.state_category ?? ""] ?? null
  );
}

export function toTaskListRow(task: TaskItem): MyTaskRow {
  return {
    id: task.id,
    projectId: task.project_id,
    name: task.name,
    project: task.project_name,
    state: task.state_name,
    stateColor: task.state_tema?.color ?? null,
    priority: task.priority,
    dueDate: task.due_date ?? "",
    updatedAt: task.updated_at.slice(0, 10),
    overdue: task.overdue,
    icon: stateIcon(task),
  };
}

export function toWorkTaskRow(task: TaskItem, index: number): MyWorkTaskRow {
  return {
    number: index + 1,
    id: task.id,
    projectId: task.project_id,
    projectName: task.project_name,
    name: task.name,
    stateName: task.state_name,
    stateIcon: stateIcon(task),
    stateColor: task.state_tema?.color ?? undefined,
    priority: task.priority,
    updatedAt: formatFullDate(task.updated_at),
    dueDate: formatFullDate(task.due_date),
    overdue: task.overdue,
  };
}
