import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import {
  getAllMyTasks,
  getMyPriorities,
  getMyRecentTasks,
  type TaskItem,
} from "../../../core/services/myWorkService";
import { themeColor } from "../utils/themePresentation";

export type MyWorkOptionKey =
  | "prioridades"
  | "asignados-para-mi"
  | "recientes"
  | "hoy-con-retraso";

export interface MyWorkTaskRow {
  number: number;
  id: number;
  projectId: number;
  projectName: string;
  name: string;
  stateName: string;
  stateIcon: string | null;
  stateColor?: string;
  priority: number;
  updatedAt: string;
  dueDate: string;
  overdue: boolean;
}

interface OptionConfig {
  title: string;
  emptyMessage: string;
  showUpdatedAt: boolean;
  fetchTasks: () => Promise<TaskItem[]>;
}

const OPTION_CONFIG: Record<MyWorkOptionKey, OptionConfig> = {
  prioridades: {
    title: "Prioridades",
    emptyMessage: "No tienes tareas con prioridad asignadas.",
    showUpdatedAt: false,
    fetchTasks: async () => (await getMyPriorities({ priority: "1,2,3,4", limit: 50 })).tasks,
  },
  "asignados-para-mi": {
    title: "Asignados para mí",
    emptyMessage: "No tienes tareas asignadas.",
    showUpdatedAt: false,
    fetchTasks: () => getAllMyTasks(),
  },
  recientes: {
    title: "Recientes",
    emptyMessage: "No tienes tareas recientes.",
    showUpdatedAt: true,
    fetchTasks: async () => (await getMyRecentTasks({ limit: 50 })).tasks,
  },
  "hoy-con-retraso": {
    title: "Hoy con retraso",
    emptyMessage: "No tienes tareas para hoy ni con retraso.",
    showUpdatedAt: false,
    fetchTasks: () => getAllMyTasks({ due: "today_overdue" }),
  },
};

const categoryIcons: Record<string, string> = {
  not_started: "circle-minus",
  active: "circle-dot",
  done: "check",
  closed: "check",
};

const dateFormat = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function formatDate(value: string | null): string {
  if (!value) return "—";
  const normalized = value.includes("T") ? value : `${value}T00:00:00`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return "—";
  return dateFormat.format(parsed);
}

export function useMyWorkOption(option: MyWorkOptionKey) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const config = OPTION_CONFIG[option];

  const query = useQuery({
    queryKey: ["my-work", option, user?.id],
    enabled: user !== null,
    staleTime: 1000 * 60 * 5,
    queryFn: config.fetchTasks,
  });

  useEffect(() => {
    if (!query.isError) return;
    addToast({
      icon: "error",
      title: `No se pudieron cargar ${config.title.toLowerCase()}`,
      message: "Intenta de nuevo en unos minutos.",
    });
  }, [query.isError, config.title, addToast]);

  const tasks = useMemo<MyWorkTaskRow[]>(() => {
    if (!query.data) return [];
    return query.data.map((task, index) => ({
      number: index + 1,
      id: task.id,
      projectId: task.project_id,
      projectName: task.project_name,
      name: task.name,
      stateName: task.state_name,
      stateIcon:
        task.state_tema?.icono ??
        categoryIcons[task.state_category ?? ""] ??
        null,
      stateColor: themeColor(task.state_tema?.color),
      priority: task.priority,
      updatedAt: formatDate(task.updated_at),
      dueDate: formatDate(task.due_date),
      overdue: task.overdue,
    }));
  }, [query.data]);

  return {
    title: config.title,
    emptyMessage: config.emptyMessage,
    showUpdatedAt: config.showUpdatedAt,
    tasks,
    isLoading: query.isLoading,
  };
}
