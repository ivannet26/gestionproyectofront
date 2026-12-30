import { httpClient } from "../api/httpClient";
import { normalizeStateName } from "../../utils/stateName";
import type {
  ProjectArea,
  ProjectCatalogs,
  ProjectStateCode,
  ProjectSummary,
  TaskStatusTemplate,
} from "../interfaces/project.interface";
import type {
  CreateProjectPayload,
  Project,
  ProjectFavoriteState,
  ProjectTaskConfiguration,
  ProjectTaskConfigurationPayload,
  TeamOption,
  WorkerCandidate,
} from "../interfaces/task.interface";
import type { ProjectChartsResponse } from "../interfaces/projectOverview.interface";

export async function getGanttPdf(projectId: number, signal: AbortSignal) {
  const { data, headers } = await httpClient.get<Blob>(
    `projects/${projectId}/gantt/export/pdf/`,
    { responseType: "blob", signal, headers: { Accept: "application/pdf" } },
  );
  const disposition: unknown = headers["content-disposition"];
  return {
    file: data,
    disposition: typeof disposition === "string" ? disposition : "",
  };
}

export function isProjectNotice(project: ProjectSummary): boolean {
  return project.lifecycle_state === "available";
}

export async function getProjects(): Promise<ProjectSummary[]> {
  const projects: ProjectSummary[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 100; page += 1) {
    const query = new URLSearchParams({ page_size: "50" });
    if (cursor) query.set("cursor", cursor);
    const { data } = await httpClient.get<{
      results: ProjectSummary[];
      next_cursor: string | null;
    }>(`projects/?${query.toString()}`);
    if (Array.isArray(data?.results)) projects.push(...data.results);
    cursor = data?.next_cursor ?? null;
    if (!cursor) break;
  }
  return projects;
}

export async function getProjectCatalogs(): Promise<ProjectCatalogs> {
  const { data } = await httpClient.get<ProjectCatalogs>("projects/catalogs/");
  return data;
}

export async function getProjectAreas(
  filters: { associated?: boolean } = {},
  cursor: string | null = null,
  signal?: AbortSignal,
): Promise<{ results: ProjectArea[]; next_cursor: string | null }> {
  const query = new URLSearchParams();
  if (filters.associated !== undefined)
    query.set("associated", String(filters.associated));
  if (cursor) query.set("cursor", cursor);
  const { data } = await httpClient.get<{
    results: ProjectArea[];
    next_cursor: string | null;
  }>(
    `projects/areas/${query.size ? "?" + query : ""}`,
    signal ? { signal } : undefined,
  );
  return data;
}

export async function getProjectCharts(
  projectId: number,
): Promise<ProjectChartsResponse> {
  const { data } = await httpClient.get<ProjectChartsResponse>(
    `projects/${projectId}/charts/`,
  );
  return data;
}

export async function getProject(projectId: number): Promise<Project> {
  const { data } = await httpClient.get<Project>(`projects/${projectId}/`);
  return data;
}

export async function setProjectFavorite(
  projectId: number,
  favorite: boolean,
): Promise<ProjectFavoriteState> {
  const { data } = favorite
    ? await httpClient.put<ProjectFavoriteState>(
        `projects/${projectId}/favorite/`,
      )
    : await httpClient.delete<ProjectFavoriteState>(
        `projects/${projectId}/favorite/`,
      );
  return data;
}

export async function getProjectTaskStates(
  projectId: number,
): Promise<ProjectTaskConfiguration> {
  const { data } = await httpClient.get<ProjectTaskConfiguration>(
    `projects/${projectId}/task-states/`,
  );
  return data;
}

export async function configureProjectTaskStates(
  projectId: number,
  payload: ProjectTaskConfigurationPayload,
): Promise<ProjectTaskConfiguration> {
  const { data } = await httpClient.patch<ProjectTaskConfiguration>(
    `projects/${projectId}/task-states/`,
    {
      ...payload,
      states: payload.states.map((state) => ({
        ...state,
        name: normalizeStateName(state.name),
      })),
    },
  );
  return data;
}

export async function getTaskStatusTemplates(
  projectId: number,
): Promise<TaskStatusTemplate[]> {
  const { data } = await httpClient.get<TaskStatusTemplate[]>(
    `projects/${projectId}/state-templates/`,
  );
  return data;
}

export async function saveTaskStatusTemplate(
  projectId: number,
  payload: Pick<TaskStatusTemplate, "name" | "states"> & { revision?: number },
  templateId?: number,
): Promise<TaskStatusTemplate> {
  const url = `projects/${projectId}/state-templates/${templateId === undefined ? "" : `${templateId}/`}`;
  const body = {
    ...payload,
    states: payload.states.map((state) => ({
      ...state,
      name: normalizeStateName(state.name),
    })),
  };
  const { data } =
    templateId === undefined
      ? await httpClient.post<TaskStatusTemplate>(url, body)
      : await httpClient.put<TaskStatusTemplate>(url, body);
  return data;
}

export async function getWorkerCandidates(
  areaIds: number[],
  search: string,
): Promise<WorkerCandidate[]> {
  const query = new URLSearchParams({ area_ids: areaIds.join(","), q: search });
  const { data } = await httpClient.get<WorkerCandidate[]>(
    `projects/workers/?${query}`,
  );
  return data;
}

export async function createProject(
  payload: CreateProjectPayload,
): Promise<Project> {
  const { data } = await httpClient.post<Project>("projects/", payload);
  return data;
}

export async function setProjectContribution(
  projectId: number,
  enabled: boolean,
): Promise<Project> {
  const { data } = await httpClient.put<Project>(
    `projects/${projectId}/contribution/`,
    { worker_contribute: enabled },
  );
  return data;
}

export async function addProjectParticipants(
  projectId: number,
  payload: {
    participant_source: "workers" | "teams";
    worker_ids?: number[];
    team_ids?: number[];
  },
): Promise<Project> {
  const { data } = await httpClient.post<Project>(
    `projects/${projectId}/members/`,
    payload,
  );
  return data;
}

export async function reopenProject(projectId: number, areaId: number): Promise<Project> {
  const { data } = await httpClient.post<Project>(`projects/${projectId}/reopen/`, {
    area_id: areaId,
  });
  return data;
}

export async function updateProject(
  projectId: number,
  payload: Partial<CreateProjectPayload> | { state_code: ProjectStateCode },
): Promise<Project> {
  const { data } = await httpClient.patch<Project>(
    `projects/${projectId}/`,
    payload,
  );
  return data;
}

export async function deleteProject(projectId: number): Promise<void> {
  await httpClient.delete<void>(`projects/${projectId}/`);
}

export async function getProjectTeamCandidates(
  areaId: number,
): Promise<TeamOption[]> {
  const { data } = await httpClient.get<TeamOption[]>(
    `projects/teams/?area_id=${areaId}`,
  );
  return data;
}

export async function getProjectAssignmentTeams(
  projectId: number,
): Promise<TeamOption[]> {
  const { data } = await httpClient.get<TeamOption[]>(
    `projects/${projectId}/assignment-teams/`,
  );
  return data;
}
