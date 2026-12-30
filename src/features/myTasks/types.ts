import type { Tema } from "../../core/interfaces/project.interface";

export const MY_WORK_OPTIONS = [
  "prioridades",
  "asignados-para-mi",
  "recientes",
  "hoy-con-retraso",
] as const;

export type MyWorkOptionKey = (typeof MY_WORK_OPTIONS)[number];

export interface TaskItem {
  id: number;
  name: string;
  project_id: number;
  project_name: string;
  state_code: string;
  state_name: string;
  state_category: string | null;
  state_tema?: Tema | null;
  priority: number;
  priority_name: string;
  start_date: string | null;
  due_date: string | null;
  overdue: boolean;
  progress: number;
  responsible_id: number | null;
  responsible_name: string | null;
  updated_at: string;
  created_at: string;
}

export interface MyWorkSummaryResponse {
  counts: {
    total: number;
    overdue: number;
    due_today: number;
    due_week: number;
    not_started: number;
    active: number;
    done: number;
    closed: number;
  };
  priorities: { code: number; name: string; total: number; pending: number }[];
  recent: TaskItem[];
  priority_tasks: TaskItem[];
}

export interface MyTasksQuery {
  project_id?: number;
  priority?: number;
  primary_priorities?: boolean;
  page_size?: number;
  state_category?: string;
  due?: string;
  search?: string;
  cursor?: string;
}

export interface MyTasksResponse {
  results: TaskItem[];
  total: number;
  cursor: string;
  next_cursor: string | null;
}

export interface MyTaskRow {
  id: number;
  projectId: number;
  name: string;
  project: string;
  state: string;
  stateColor: string | null;
  priority: number;
  dueDate: string;
  updatedAt: string;
  overdue: boolean;
  icon: string | null;
}

export interface MyWorkTaskRow {
  number: number;
  id: number;
  projectId: number;
  projectName: string;
  name: string;
  stateName: string;
  stateIcon: string | null;
  stateColor?: string;
  priority: number;
  updatedAt: string;
  dueDate: string;
  overdue: boolean;
}

export interface SelectedTask {
  projectId: number;
  taskId: number;
}

export function isMyWorkOptionKey(value: string): value is MyWorkOptionKey {
  return (MY_WORK_OPTIONS as readonly string[]).includes(value);
}
