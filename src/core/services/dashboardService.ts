import { httpClient } from "../api/httpClient";
import type {
  DashboardFilters,
  DashboardStatistics,
} from "../interfaces/dashboard.interface";

export async function getDashboardStatistics(
  filters: DashboardFilters = {},
  signal?: AbortSignal,
): Promise<DashboardStatistics> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) query.set(key, String(value));
  }
  const { data } = await httpClient.get<DashboardStatistics>(
    `projects/dashboard/statistics/${query.size ? "?" + query : ""}`,
    { signal },
  );
  return data;
}
