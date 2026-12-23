import { Link } from "react-router";
import type { Favorite } from "../../../core/services/quickTaskService";
import { projectPath } from "../../../routes";
import FolderIcon from "../../../shared/icons/FolderIcon";
import ListIcon from "../../../shared/icons/nav/ListIcon";
import XIcon from "../../../shared/icons/actions/XIcon";
import NavGroup from "../../layout/Sidebar/SectionNav/NavGroup/NavGroup";
import { useFavoritesNav } from "./useFavoritesNav";

const keyOf = (item: Favorite) => `${item.project_id}:${item.task_id}`;

export default function FavoritesNav() {
  const { items, remove } = useFavoritesNav();
  if (items.length === 0) return null;

  return (
    <NavGroup title="Favoritos" defaultOpen={false}>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => {
          const Icon = item.task_id ? ListIcon : FolderIcon;
          return (
            <li key={keyOf(item)} className="min-w-0">
              <div className="group badge min-w-0 [&:has(.nav-action:hover)]:bg-transparent dark:[&:has(.nav-action:hover)]:bg-transparent">
                <Link
                  data-task-id={item.task_id ?? undefined}
                  data-project-id={item.project_id}
                  className="flex min-w-0 flex-1 items-center gap-1.5"
                  to={
                    item.task_id
                      ? `${projectPath(item.project_id)}?vista=lista&tarea=${item.task_id}`
                      : projectPath(item.project_id)
                  }
                >
                  <Icon className="size-4 shrink-0 ml-1" fill={false} />
                  <span className=" flex-1 truncate">{item.name}</span>
                </Link>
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
    </NavGroup>
  );
}
