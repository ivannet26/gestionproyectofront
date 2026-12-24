export interface ProjectArea {
  id: number;
  name: string;
}

export type ProjectStateCode = "PENDIENTE" | "EN_CURSO" | "COMPLETADO";

export interface ProjectSummary {
  id: number;
  name: string;
  description: string;
  start_date: string | null;
  end_date: string | null;
  state_code: string;
  lifecycle_state: "available" | "assigned" | "concluded" | "cancelled" | null;
  sidebar_assigned: boolean;
  available: boolean;
  has_associated_workers: boolean;
  areas: ProjectArea[];
  worker_edit: boolean;
  worker_state: boolean;
  worker_create: boolean;
  permissions: {
    manage: boolean;
    create_tasks: boolean;
    assign_tasks: boolean;
  };
}

export interface ProjectAreaGroup extends ProjectArea {
  projects: ProjectSummary[];
}

export type StateCategory =
  | "not_started"
  | "active"
  | "done"
  | "closed"
  | CategoriaEstado;

export type CategoriaEstado = "NO_INICIADO" | "ACTIVO" | "CERRADO";

export interface ProyectoEstado {
  id: number;
  proyecto_id: number;
  nombre: string;
  categoria: CategoriaEstado;
  color: string;
  icono: string;
  orden: number;
  task_count?: number;
}

export type Tema = {
  id: number;
  color: string;
  icono: string;
};

export interface ProjectTaskState {
  id?: number;
  code: string;
  name: string;
  category?: StateCategory;
  color?: string;
  tema_id?: number;
  tema?: Tema | null;
}

export interface TaskStatusTemplate {
  id: number | string;
  name: string;
  preset: boolean;
  revision: number;
  states: { name: string; category: StateCategory; tema_id: number }[];
}

export interface ProjectCatalogs {
  specialties?: { id: number; name: string }[];
  task_templates?: TaskStatusTemplate[];
  creation_date?: string;
  areas: ProjectArea[];
  states: ProjectTaskState[];
  priorities: { code: number; name: string }[];
}
