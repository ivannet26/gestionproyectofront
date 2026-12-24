import type { CategoriaEstado } from "../../../../core/interfaces/project.interface";
import { STATUS_COLOR } from "../../../../utils/statusColors";

export type TemplateState = {
  nombre: string;
  categoria: CategoriaEstado;
  color: string;
  icono: string;
  orden: number;
};

export type StatusTemplate = {
  id: string;
  name: string;
  description: string;
  states: TemplateState[];
};

export const CATEGORIES: { value: CategoriaEstado; label: string }[] = [
  { value: "NO_INICIADO", label: "Por iniciar" },
  { value: "ACTIVO", label: "Activo" },
  { value: "CERRADO", label: "Cerrado" },
];

export const DEFAULT_ICON: Record<CategoriaEstado, string> = {
  NO_INICIADO: "circle-dashed",
  ACTIVO: "circle-half",
  CERRADO: "check",
};

export const DEFAULT_COLOR: Record<CategoriaEstado, string> = {
  NO_INICIADO: STATUS_COLOR.slate,
  ACTIVO: STATUS_COLOR.sky,
  CERRADO: STATUS_COLOR.emerald,
};

export const STATUS_TEMPLATES: StatusTemplate[] = [
  {
    id: "custom",
    name: "Personalizado",
    description: "Define manualmente los estados del proyecto.",
    states: [],
  },
  {
    id: "estandar",
    name: "Estandar",
    description: "Flujo basico de 3 estados.",
    states: [
      { nombre: "Pendiente", categoria: "NO_INICIADO", color: STATUS_COLOR.slate, icono: "circle-dashed", orden: 1 },
      { nombre: "En proceso", categoria: "ACTIVO", color: STATUS_COLOR.sky, icono: "circle-half", orden: 2 },
      { nombre: "Completado", categoria: "CERRADO", color: STATUS_COLOR.emerald, icono: "check", orden: 3 },
    ],
  },
  {
    id: "kanban",
    name: "Kanban",
    description: "Incluye seguimiento y bloqueo.",
    states: [
      { nombre: "Por iniciar", categoria: "NO_INICIADO", color: STATUS_COLOR.slate, icono: "circle-dashed", orden: 1 },
      { nombre: "En curso", categoria: "ACTIVO", color: STATUS_COLOR.sky, icono: "circle-half", orden: 2 },
      { nombre: "Bloqueado", categoria: "ACTIVO", color: STATUS_COLOR.red, icono: "alert-circle", orden: 3 },
      { nombre: "Terminado", categoria: "CERRADO", color: STATUS_COLOR.emerald, icono: "check", orden: 4 },
    ],
  },
  {
    id: "scrum",
    name: "Scrum",
    description: "Backlog, desarrollo y revision.",
    states: [
      { nombre: "Backlog", categoria: "NO_INICIADO", color: STATUS_COLOR.slate, icono: "circle-dashed", orden: 1 },
      { nombre: "Por hacer", categoria: "NO_INICIADO", color: STATUS_COLOR.neutral, icono: "circle-dot", orden: 2 },
      { nombre: "En desarrollo", categoria: "ACTIVO", color: STATUS_COLOR.sky, icono: "circle-half", orden: 3 },
      { nombre: "En revision", categoria: "ACTIVO", color: STATUS_COLOR.purple, icono: "search", orden: 4 },
      { nombre: "Completado", categoria: "CERRADO", color: STATUS_COLOR.emerald, icono: "check", orden: 5 },
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    description: "Desde ideas hasta publicacion.",
    states: [
      { nombre: "Ideas", categoria: "NO_INICIADO", color: STATUS_COLOR.slate, icono: "circle-dashed", orden: 1 },
      { nombre: "Planificado", categoria: "NO_INICIADO", color: STATUS_COLOR.neutral, icono: "calendar", orden: 2 },
      { nombre: "En redaccion", categoria: "ACTIVO", color: STATUS_COLOR.sky, icono: "edit", orden: 3 },
      { nombre: "En aprobacion", categoria: "ACTIVO", color: STATUS_COLOR.amber, icono: "search", orden: 4 },
      { nombre: "Publicado", categoria: "CERRADO", color: STATUS_COLOR.emerald, icono: "check", orden: 5 },
    ],
  },
];
