import { httpClient } from "../api/httpClient";
import { setProjectFavorite } from "./projectService";
import type { TaskIdentity } from "../interfaces/task.interface";

export interface Favorite {
  project_id: number;
  task_id: number | null;
  name: string;
  state_code?: string | null;
  state_name?: string | null;
  state_category?: string | null;
  state_color?: string | null;
  state_tema?: {
    icono?: string | null;
    color?: string | null;
  } | null;
}
export interface Receipt {
  action: "unschedule" | "archive";
  key: string;
  token: string | null;
  expires: string;
  undone: boolean;
  remaining_ms: number;
}
const base = (t: TaskIdentity) => `projects/${t.projectId}/tasks/${t.taskId}/`;
export async function listFavorites() {
  return (await httpClient.get<Favorite[]>("projects/favorites/")).data;
}
export async function setFavorite(item: Favorite, enabled: boolean) {
  if (item.task_id === null)
    return setProjectFavorite(item.project_id, enabled);
  const url =
    base({ projectId: item.project_id, taskId: item.task_id }) + "favorite/";
  if (enabled) await httpClient.put<void>(url);
  else await httpClient.delete<void>(url);
}
export async function relationOptions(task: TaskIdentity) {
  return (await httpClient.get<string[]>(base(task) + "relation-options/"))
    .data;
}
export async function taskOperation(
  task: TaskIdentity,
  action: Receipt["action"],
  revision: string,
  key: string,
) {
  return (
    await httpClient.post<Receipt>(base(task) + "operations/", {
      action,
      revision,
      key,
    })
  ).data;
}
export async function undoTaskOperation(task: TaskIdentity, key: string, token: string) {
  await httpClient.post<void>(base(task) + `operations/${key}/undo/`, { token });
}
