import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import type {
  MyWorkOptionKey,
  MyWorkTaskRow,
  SelectedTask,
} from "../types";
import { OPTION_CONFIG } from "../utils/optionConfig";
import { toWorkTaskRow } from "../utils/taskRows";

const STALE_TIME = 5 * 60 * 1000;

export function useMyWorkOption(option: MyWorkOptionKey) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const config = OPTION_CONFIG[option];
  const [selectedTask, setSelectedTask] = useState<SelectedTask | null>(null);

  const query = useQuery({
    queryKey: ["my-work", option, user?.id],
    enabled: user !== null,
    staleTime: STALE_TIME,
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

  const tasks = useMemo<MyWorkTaskRow[]>(
    () => (query.data ?? []).map(toWorkTaskRow),
    [query.data],
  );

  function openTask(task: MyWorkTaskRow) {
    setSelectedTask({ projectId: task.projectId, taskId: task.id });
  }

  function closeTask() {
    setSelectedTask(null);
  }

  return {
    title: config.title,
    emptyMessage: config.emptyMessage,
    showUpdatedAt: config.showUpdatedAt,
    tasks,
    isLoading: query.isLoading,
    selectedTask,
    openTask,
    closeTask,
  };
}
