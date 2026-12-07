import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorText } from "../../../core/api/httpClient";
import {
  listFavorites,
  setFavorite,
} from "../../../core/services/quickTaskService";
import type { Favorite } from "../../../core/services/quickTaskService";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";

export function useFavoritesNav() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const client = useQueryClient();
  const userId = user?.id ?? 0;

  const favorites = useQuery({
    queryKey: ["favorites", userId],
    queryFn: listFavorites,
    enabled: userId > 0,
  });

  const remove = useMutation({
    mutationFn: (item: Favorite) => setFavorite(item, false),
    onSuccess: async (_data, item) => {
      await client.invalidateQueries({ queryKey: ["favorites", userId] });
      if (!item.task_id) {
        const scopes = new Set([
          "tasks",
          "project",
          "projects",
          "favorites",
          "my-tasks",
          "my-work-summary",
          "task",
          "task-relations",
          "task-activity",
          "task-subtasks",
          "projectCharts",
          "relation-options",
          "quick-candidates",
        ]);
        await client.invalidateQueries({
          predicate: (q) => scopes.has(String(q.queryKey[0])),
        });
      }
    },
    onError: (err) => {
      addToast({
        icon: "error",
        title: "No se pudo actualizar favoritos",
        message: errorText(err),
      });
    },
  });

  return {
    items: favorites.data ?? [],
    isLoading: favorites.isLoading,
    remove: remove.mutate,
  };
}
