import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import {
  getMyPriorities,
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
  stateColor: string | null;
  priority: number;
  dueDate: string;
  updatedAt: string;
  overdue: boolean;
  icon: string | null;
}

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
    stateColor: task.state_tema?.color ?? null,
    priority: task.priority,
    dueDate: task.due_date ?? "",
    updatedAt: task.updated_at.slice(0, 10),
    overdue: task.overdue,
    icon: task.state_tema?.icono ?? categoryIcons[task.state_category ?? ""] ?? null,
  };
}

export function useMyTasksPanels() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const summary = useMyWorkSummary();

  const priorities = useQuery({
    queryKey: ["my-tasks", "panel-priorities", user?.id],
    enabled: user !== null,
    staleTime: 1000 * 60 * 5,
    queryFn: () => getMyPriorities({ priority: "1,2,3,4", limit: 5 }),
  });

  const assigned = useQuery({
    queryKey: ["my-tasks", "assigned", user?.id],
    enabled: user !== null,
    staleTime: 1000 * 60 * 5,
    queryFn: () => getMyTasksPage(),
  });

  const todayOverdue = useQuery({
    queryKey: ["my-tasks", "today-overdue", user?.id],
    enabled: user !== null,
    staleTime: 1000 * 60 * 5,
    queryFn: () => getMyTasksPage({ due: "today_overdue" }),
  });

  const hasError =
    priorities.isError ||
    assigned.isError ||
    todayOverdue.isError ||
    summary.isError;

  useEffect(() => {
    if (!hasError) return;
    addToast({
      icon: "error",
      title: "No se pudieron cargar tus tareas",
      message: "Intenta de nuevo en unos minutos.",
    });
  }, [hasError, addToast]);

  const rows = (data?: { results: TaskItem[] }) =>
    (data?.results ?? []).slice(0, 5).map(toRow);

  return {
    priorities: {
      tasks: (priorities.data?.tasks ?? []).map(toRow),
      loading: priorities.isLoading,
    },
    assigned: { tasks: rows(assigned.data), loading: assigned.isLoading },
    recent: {
      tasks: (summary.summary?.recent ?? []).map(toRow),
      loading: summary.isLoading,
    },
    todayOverdue: {
      tasks: rows(todayOverdue.data),
      loading: todayOverdue.isLoading,
    },
  };
}
