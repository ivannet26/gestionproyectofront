import { useState } from "react";
import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { Favorite } from "../../../../core/services/quickTaskService";
import { projectPath } from "../../../../routes";
import StarIcon from "../../../../shared/icons/StarIcon";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import TaskQuickDetail from "../../../home/shared/task-detail/TaskQuickDetail";
import { useFavoritesNav } from "../../../home/quick/useFavoritesNav";
import { resolveFavoriteStatus } from "../resolveFavoriteStatus";
import HeaderFavoritesSkeleton from "./HeaderFavoritesSkeleton";

type SelectedTask = { projectId: number; taskId: number };

const keyOf = (item: Favorite) => `${item.project_id}:${item.task_id}`;
const pillClass =
  "flex shrink-0 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-2 py-1.5 text-xs font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300";

export default function HeaderFavorites() {
  const { items, isLoading } = useFavoritesNav();
  const [selected, setSelected] = useState<SelectedTask | null>(null);
  const client = useQueryClient();

  if (isLoading) return <HeaderFavoritesSkeleton />;

  const countLabel = `${items.length} ${items.length === 1 ? "favorito" : "favoritos"}`;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-hidden">
      <div className={pillClass}>
        <StarIcon className="size-3.5 shrink-0 text-yellow-400" fill />
        <span className="whitespace-nowrap">{countLabel}</span>
      </div>

      {items.map((item) => {
        const isTask = item.task_id !== null;
        const status = isTask ? resolveFavoriteStatus(item, client) : null;
        const TaskStatusIcon = status?.Icon;

        if (isTask && TaskStatusIcon) {
          return (
            <button
              key={keyOf(item)}
              type="button"
              className={`${pillClass} max-w-48 text-left hover:bg-neutral-100 dark:hover:bg-neutral-900 `}
              onClick={() =>
                setSelected({
                  projectId: item.project_id,
                  taskId: item.task_id!,
                })
              }
            >
              <span
                className="inline-flex shrink-0"
                style={status.color ? { color: status.color } : undefined}
              >
                <TaskStatusIcon className="size-3.5" fill />
              </span>
              <span className="truncate">{item.name}</span>
            </button>
          );
        }

        return (
          <Link
            key={keyOf(item)}
            to={projectPath(item.project_id)}
            className={`${pillClass} max-w-48 hover:bg-neutral-100 dark:hover:bg-neutral-900`}
          >
            <ListIcon className="size-3.5 shrink-0" fill={false} />
            <span className="truncate">{item.name}</span>
          </Link>
        );
      })}

      {selected && (
        <TaskQuickDetail
          projectId={selected.projectId}
          taskId={selected.taskId}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
