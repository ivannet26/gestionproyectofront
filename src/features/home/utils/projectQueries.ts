import type { QueryClient } from "@tanstack/react-query";
import type { ProjectSummary } from "../../../core/interfaces/project.interface";

export function refreshProjectLists(client: QueryClient) {
  for (const key of ["projects", "dashboardStatistics", "favorites"]) {
    void client.invalidateQueries({ queryKey: [key] });
  }
}

export function refreshProjectState(client: QueryClient, id: number) {
  refreshProjectLists(client);
  void client.invalidateQueries({ queryKey: ["project", id] });
}

export function refreshAfterTaskCreation(client: QueryClient, id: number) {
  const project = client.getQueryData<ProjectSummary>(["project", id]);
  if (project?.state_code !== "EN_CURSO") refreshProjectState(client, id);
  else void client.invalidateQueries({ queryKey: ["dashboardStatistics"] });
}
