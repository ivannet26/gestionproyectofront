import type { QueryClient } from "@tanstack/react-query";
import type { Favorite } from "../../../core/services/quickTaskService";
import type { Task } from "../../../core/interfaces/task.interface";
import type { StateCategory } from "../../../core/interfaces/project.interface";
import { getIcon } from "../../../shared/icons/icon-catalog";
import { categoryValue, stateCategories } from "../../home/utils/stateGroups";

export function resolveFavoriteStatus(item: Favorite, client: QueryClient) {
  let icono = item.state_tema?.icono ?? null;
  let color = item.state_tema?.color ?? item.state_color ?? null;
  let code = item.state_code ?? null;
  let category: StateCategory | string | null = item.state_category ?? null;
  let name = item.state_name ?? null;

  if (!icono && !color && item.task_id !== null) {
    const cachedTask = client.getQueryData<Task>([
      "task",
      item.project_id,
      item.task_id,
    ]);
    const match =
      cachedTask ??
      client
        .getQueriesData<Task[]>({ queryKey: ["tasks", item.project_id] })
        .flatMap(([, rows]) => (Array.isArray(rows) ? rows : []))
        .find((row) => row.id === item.task_id);

    if (match) {
      icono = match.state_tema?.icono ?? null;
      color = match.state_tema?.color ?? match.state_color ?? null;
      code = match.state_code ?? null;
      category = match.state_category ?? null;
      name = match.state_name ?? null;
    }
  }

  const tone =
    color ??
    (code === "CANCELADA" || name === "CANCELADA"
      ? "#a42a28"
      : stateCategories.find(
          (entry) =>
            entry.value ===
            categoryValue({
              code: code ?? "",
              category: (category as StateCategory | undefined) ?? undefined,
            }),
        )?.color);

  return { Icon: getIcon(icono), color: tone };
}
