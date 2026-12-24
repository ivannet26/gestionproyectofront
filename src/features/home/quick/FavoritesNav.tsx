import { useState } from "react";
import { Link } from "react-router";
import type { Favorite } from "../../../core/services/quickTaskService";
import { projectPath } from "../../../routes";
import FolderIcon from "../../../shared/icons/FolderIcon";
import ListIcon from "../../../shared/icons/nav/ListIcon";
import XIcon from "../../../shared/icons/actions/XIcon";
import NavGroup from "../../layout/Sidebar/SectionNav/NavGroup/NavGroup";
import TaskQuickDetail from "../shared/task-detail/TaskQuickDetail";
import { useFavoritesNav } from "./useFavoritesNav";

const keyOf = (item: Favorite) => `${item.project_id}:${item.task_id}`;

type SelectedTask = { projectId: number; taskId: number };

export default function FavoritesNav() {
  const { items, remove } = useFavoritesNav();
  const [selected, setSelected] = useState<SelectedTask | null>(null);
  if (items.length === 0) return null;

  return (
    <NavGroup title="Favoritos" defaultOpen={false}>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => {
          const Icon = item.task_id ? ListIcon : FolderIcon;
          return (
            <li key={keyOf(item)} className="min-w-0">
              <div className="group badge min-w-0 [&:has(.nav-action:hover)]:bg-transparent dark:[&:has(.nav-action:hover)]:bg-transparent">
                {item.task_id ? (
                  <button
                    type="button"
                    data-task-id={item.task_id}
                    data-project-id={item.project_id}
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                    onClick={() =>
                      setSelected({
                        projectId: item.project_id,
                        taskId: item.task_id!,
                      })
                    }
                  >
                    <Icon className="size-4 shrink-0 ml-1" fill={false} />
                    <span className="flex-1 truncate">{item.name}</span>
                  </button>
                ) : (
                  <Link
                    data-project-id={item.project_id}
                    className="flex min-w-0 flex-1 items-center gap-1.5"
                    to={projectPath(item.project_id)}
                  >
                    <Icon className="size-4 shrink-0 ml-1" fill={false} />
                    <span className="flex-1 truncate">{item.name}</span>
                  </Link>
                )}
                <button
                  type="button"
                  className="nav-action hidden group-hover:block shrink-0 rounded-lg p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700"
                  onClick={() => remove(item)}
                >
                  <XIcon className="size-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {selected && (
        <TaskQuickDetail
          projectId={selected.projectId}
          taskId={selected.taskId}
          onClose={() => setSelected(null)}
        />
      )}
    </NavGroup>
  );
}
