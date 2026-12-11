import { httpClient } from "../api/httpClient";
import type { Tema } from "../interfaces/project.interface";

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

export async function getMyWorkSummary(): Promise<MyWorkSummaryResponse> {
  const { data } = await httpClient.get<MyWorkSummaryResponse>("my-work/summary/");
  return data;
}

export async function getMyTasksPage(query: {
  project_id?: number;
  priority?: number;
  primary_priorities?: boolean;
  page_size?: number;
  state_category?: string;
  due?: string;
  search?: string;
  cursor?: string;
} = {}): Promise<{ results: TaskItem[]; total: number; cursor: string; next_cursor: string | null }> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      params.append(key, String(value));
  });
  const { data } = await httpClient.get<{
    results: TaskItem[];
    total: number;
    cursor: string;
    next_cursor: string | null;
  }>(`my-work/tasks/?${params.toString()}`);
  return data;
}

<<<<<<< HEAD
export async function getMyPriorities(): Promise<TaskItem[]> {
  const all: TaskItem[] = [];
  let cursor: string | undefined;

  do {
    const data = await getMyTasksPage({ primary_priorities: true, page_size: 50, cursor });
=======
export async function getMyPriorities(query: {
  priority?: string;
  limit?: number;
} = {}): Promise<{ tasks: TaskItem[] }> {
  const params = new URLSearchParams();
  if (query.priority) params.set("priority", query.priority);
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  const qs = params.toString();
  const { data } = await httpClient.get<{ tasks: TaskItem[] }>(
    `my-work/priorities/${qs ? `?${qs}` : ""}`,
  );
  return data;
}

export async function getMyRecentTasks(query: {
  limit?: number;
} = {}): Promise<{ tasks: TaskItem[] }> {
  const params = new URLSearchParams();
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  const qs = params.toString();
  const { data } = await httpClient.get<{ tasks: TaskItem[] }>(
    `my-work/recent/${qs ? `?${qs}` : ""}`,
  );
  return data;
}

export async function getAllMyTasks(query: {
  project_id?: number;
  priority?: number;
  state_category?: string;
  due?: string;
  search?: string;
} = {}): Promise<TaskItem[]> {
  const all: TaskItem[] = [];
  let cursor: string | undefined;

  for (let page = 0; page < 20; page++) {
    const data = await getMyTasksPage(cursor ? { ...query, cursor } : query);
>>>>>>> produccion
    all.push(...data.results);
    cursor = data.next_cursor ?? undefined;
  } while (cursor);

  return all;
}
