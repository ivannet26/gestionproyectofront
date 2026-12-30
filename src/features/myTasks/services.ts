import { httpClient } from "../../core/api/httpClient";
import type {
  MyTasksQuery,
  MyTasksResponse,
  MyWorkSummaryResponse,
  TaskItem,
} from "./types";

export async function getMyWorkSummary(): Promise<MyWorkSummaryResponse> {
  const { data } = await httpClient.get<MyWorkSummaryResponse>(
    "my-work/summary/",
  );
  return data;
}

export async function getMyTasksPage(
  query: MyTasksQuery = {},
): Promise<MyTasksResponse> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      params.append(key, String(value));
  });
  const queryString = params.toString();
  const { data } = await httpClient.get<MyTasksResponse>(
    queryString ? `my-work/tasks/?${queryString}` : "my-work/tasks/",
  );
  return data;
}

export async function getMyPriorities(): Promise<TaskItem[]> {
  const all: TaskItem[] = [];
  let cursor: string | undefined;

  do {
    const data = await getMyTasksPage({
      primary_priorities: true,
      page_size: 50,
      cursor,
    });
    all.push(...data.results);
    cursor = data.next_cursor ?? undefined;
  } while (cursor);

  return all;
}
