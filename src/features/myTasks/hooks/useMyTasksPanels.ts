import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import { getMyTasksPage } from "../services";
import type {
  MyTaskRow,
  MyTasksResponse,
  SelectedTask,
} from "../types";
import { toTaskListRow } from "../utils/taskRows";
import { useMyWorkSummary } from "./useMyWorkSummary";

const STALE_TIME = 5 * 60 * 1000;

function toRows(data?: MyTasksResponse): MyTaskRow[] {
  return (data?.results ?? []).slice(0, 5).map(toTaskListRow);
}

export function useMyTasksPanels() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const summary = useMyWorkSummary();
  const [selectedTask, setSelectedTask] = useState<SelectedTask | null>(null);
  const queryBase = { enabled: user !== null, staleTime: STALE_TIME };

  const priorities = useQuery({
    ...queryBase,
    queryKey: ["my-tasks", "panel-priorities", user?.id],
    queryFn: () => getMyTasksPage({ primary_priorities: true, page_size: 5 }),
  });

  const assigned = useQuery({
    ...queryBase,
    queryKey: ["my-tasks", "assigned", user?.id],
    queryFn: () => getMyTasksPage({ page_size: 5 }),
  });

  const todayOverdue = useQuery({
    ...queryBase,
    queryKey: ["my-tasks", "today-overdue", user?.id],
    queryFn: () => getMyTasksPage({ due: "today_overdue", page_size: 5 }),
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

  function openTask(task: MyTaskRow) {
    setSelectedTask({ projectId: task.projectId, taskId: task.id });
  }

  function closeTask() {
    setSelectedTask(null);
  }

  return {
    priorities: {
      tasks: toRows(priorities.data),
      loading: priorities.isLoading,
    },
    assigned: { tasks: toRows(assigned.data), loading: assigned.isLoading },
    recent: {
      tasks: (summary.summary?.recent ?? []).map(toTaskListRow),
      loading: summary.isLoading,
    },
    todayOverdue: {
      tasks: toRows(todayOverdue.data),
      loading: todayOverdue.isLoading,
    },
    selectedTask,
    openTask,
    closeTask,
  };
}
