import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import {
  getAllMyTasks,
  type TaskItem,
} from "../../../core/services/myWorkService";
import { themeColor } from "../utils/themePresentation";

export interface PriorityTaskRow {
  number: number;
  id: number;
  projectId: number;
  projectName: string;
  name: string;
  stateName: string;
  stateIcon: string | null;
  stateColor?: string;
  priority: number;
  age: string;
  dueDate: string;
  overdue: boolean;
}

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

function formatAge(task: TaskItem): string {
  const source = task.created_at ?? task.start_date ?? task.updated_at;
  if (!source) return "—";
  const parsed = new Date(
    source.includes("T") ? source : `${source}T00:00:00`,
  );
  if (Number.isNaN(parsed.getTime())) return "—";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const created = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
  );
  const days = Math.max(
    0,
    Math.floor((today.getTime() - created.getTime()) / 86_400_000),
  );
  if (days === 0) return "Hoy";
  if (days === 1) return "1 día";
  return `${days} días`;
}

function formatDueDate(value: string | null): string {
  if (!value) return "—";
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "—";
  return dateFormat.format(parsed);
}

export function useMyPriorities() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const query = useQuery({
    queryKey: ["my-tasks", "priorities", user?.id],
    enabled: user !== null,
    staleTime: 1000 * 60 * 5,
    queryFn: getAllMyTasks,
  });

  useEffect(() => {
    if (!query.isError) return;
    addToast({
      icon: "error",
      title: "No se pudieron cargar tus prioridades",
      message: "Intenta de nuevo en unos minutos.",
    });
  }, [query.isError, addToast]);

  const tasks = useMemo<PriorityTaskRow[]>(() => {
    if (!user || !query.data) return [];
    return query.data
      .filter((task) => task.priority > 0 && task.responsible_id === user.id)
      .sort((a, b) => {
        if (a.priority !== b.priority) return a.priority - b.priority;
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return a.due_date.localeCompare(b.due_date);
      })
      .map((task, index) => ({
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
        age: formatAge(task),
        dueDate: formatDueDate(task.due_date),
        overdue: task.overdue,
      }));
  }, [query.data, user]);

  return {
    tasks,
    isLoading: query.isLoading,
  };
}
