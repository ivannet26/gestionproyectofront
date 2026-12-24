import type {
  CategoriaEstado,
  ProyectoEstado,
} from "../interfaces/project.interface";
import { httpClient } from "../api/httpClient";
import { normalizeStateName } from "../../utils/stateName";

export interface ProyectoEstadoInput {
  id?: number;
  client_key?: string;
  nombre: string;
  categoria: CategoriaEstado;
  color?: string;
  icono?: string;
  orden?: number;
}

export interface ReplaceProyectoEstadosPayload {
  states: ProyectoEstadoInput[];
  replacements?: Record<string, string>;
}

export async function getProyectoEstados(
  projectId: number,
): Promise<ProyectoEstado[]> {
  const { data } = await httpClient.get<ProyectoEstado[]>(
    `projects/${projectId}/estados/`,
  );
  return data;
}

export async function createProyectoEstado(
  projectId: number,
  payload: Omit<ProyectoEstadoInput, "id" | "client_key">,
): Promise<ProyectoEstado> {
  const { data } = await httpClient.post<ProyectoEstado>(
    `projects/${projectId}/estados/`,
    { ...payload, nombre: normalizeStateName(payload.nombre) },
  );
  return data;
}

export async function updateProyectoEstado(
  estadoId: number,
  payload: Partial<Omit<ProyectoEstadoInput, "id" | "client_key">>,
): Promise<ProyectoEstado> {
  const body =
    payload.nombre === undefined
      ? payload
      : { ...payload, nombre: normalizeStateName(payload.nombre) };
  const { data } = await httpClient.patch<ProyectoEstado>(
    `estados/${estadoId}/`,
    body,
  );
  return data;
}

export async function deleteProyectoEstado(
  estadoId: number,
  replacementEstadoId?: number,
): Promise<void> {
  await httpClient.delete<void>(`estados/${estadoId}/`, {
    data: replacementEstadoId
      ? { replacement_estado_id: replacementEstadoId }
      : {},
  });
}

export async function replaceProyectoEstados(
  projectId: number,
  payload: ReplaceProyectoEstadosPayload,
): Promise<ProyectoEstado[]> {
  const { data } = await httpClient.put<ProyectoEstado[]>(
    `projects/${projectId}/estados/`,
    {
      ...payload,
      states: payload.states.map((state) => ({
        ...state,
        nombre: normalizeStateName(state.nombre),
      })),
    },
  );
  return data;
}
