import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import {
  getMyTasksPage,
  type TaskItem,
} from "../../../core/services/myWorkService";
import { useMyWorkSummary } from "./useMyWorkSummary";

export interface MyTaskRow {
  id: number;
  projectId: number;
  name: string;
  project: string;
  state: string;
  dueDate: string;
  updatedAt: string;
  icon: string | null;
}

type TaskFilter = "today" | "overdue";

const categoryIcons: Record<string, string> = {
  not_started: "circle-minus",
  active: "circle-dot",
  done: "check",
  closed: "check",
};

function toRow(task: TaskItem): MyTaskRow {
  return {
    id: task.id,
    projectId: task.project_id,
    name: task.name,
    project: task.project_name,
    state: task.state_name,
    dueDate: task.due_date ?? "",
    updatedAt: task.updated_at.slice(0, 10),
    icon: task.state_tema?.icono ?? categoryIcons[task.state_category ?? ""] ?? null,
  };
}

function useTasks(filter?: TaskFilter) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["my-tasks", filter ?? "assigned"],
    enabled: user !== null,
    staleTime: 1000 * 60 * 5,
    queryFn: () => getMyTasksPage(filter ? { due: filter } : {}),
  });
}

export function useMyTasksPanels() {
  const assigned = useTasks();
  const today = useTasks("today");
  const overdue = useTasks("overdue");
  const summary = useMyWorkSummary();
  const { addToast } = useToast();
  const hasError =
    assigned.isError || today.isError || overdue.isError || summary.isError;

  useEffect(() => {
    if (!hasError) return;
    addToast({
      icon: "error",
      title: "No se pudieron cargar tus tareas",
      message: "Intenta de nuevo en unos minutos.",
    });
  }, [hasError, addToast]);

  const rows = (data?: { results: TaskItem[] }) =>
    (data?.results ?? []).map(toRow);

  return {
    recent: {
      tasks: (summary.summary?.recent ?? []).map(toRow),
      loading: summary.isLoading,
    },
    overdue: { tasks: rows(overdue.data), loading: overdue.isLoading },
    today: { tasks: rows(today.data), loading: today.isLoading },
    assigned: { tasks: rows(assigned.data), loading: assigned.isLoading },
  };
}
