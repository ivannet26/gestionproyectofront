import { getMyPriorities, getMyTasksPage, getMyWorkSummary } from "../services";
import type { MyWorkOptionKey, TaskItem } from "../types";

interface OptionConfig {
  title: string;
  emptyMessage: string;
  showUpdatedAt: boolean;
  fetchTasks: () => Promise<TaskItem[]>;
}

export const OPTION_CONFIG: Record<MyWorkOptionKey, OptionConfig> = {
  prioridades: {
    title: "Prioridades",
    emptyMessage: "No tienes tareas con prioridad asignadas.",
    showUpdatedAt: false,
    fetchTasks: () => getMyPriorities(),
  },
  "asignados-para-mi": {
    title: "Asignados para mí",
    emptyMessage: "No tienes tareas asignadas.",
    showUpdatedAt: false,
    fetchTasks: async () => (await getMyTasksPage()).results,
  },
  recientes: {
    title: "Recientes",
    emptyMessage: "No tienes tareas recientes.",
    showUpdatedAt: true,
    fetchTasks: async () => (await getMyWorkSummary()).recent,
  },
  "hoy-con-retraso": {
    title: "Hoy con retraso",
    emptyMessage: "No tienes tareas para hoy ni con retraso.",
    showUpdatedAt: false,
    fetchTasks: async () =>
      (await getMyTasksPage({ due: "today_overdue" })).results,
  },
};
