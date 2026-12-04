import ChevronIcon from "../../../shared/icons/nav/ChevronIcon";
import StarIcon from "../../../shared/icons/StarIcon";

interface FavoritesToggleProps {
  collapsed: boolean;
  count: number;
  onToggle: () => void;
}

export default function FavoritesToggle({
  collapsed,
  count,
  onToggle,
}: FavoritesToggleProps) {
  return (
    <button
      type="button"
      className="group/toggle inline-flex shrink-0 items-center gap-1.5 rounded-md bg-white px-2 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-600 aria-[expanded=false]:w-24 aria-[expanded=false]:justify-center aria-[expanded=false]:bg-transparent aria-[expanded=false]:py-0 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
      aria-label={collapsed ? "Mostrar favoritos" : "Plegar favoritos"}
      title={collapsed ? "Mostrar favoritos" : "Plegar favoritos"}
      aria-expanded={!collapsed}
      onClick={onToggle}
    >
      {collapsed ? (
        <span
          aria-hidden="true"
          className="grid h-3 w-full place-items-center pointer-coarse:h-7"
        >
          <span className="col-start-1 row-start-1 h-0.5 w-6 rounded-full bg-neutral-400 group-hover/favorites:invisible group-focus-visible/toggle:invisible pointer-coarse:hidden dark:bg-neutral-500" />
          <ChevronIcon className="invisible col-start-1 row-start-1 size-3 group-hover/favorites:visible group-focus-visible/toggle:visible pointer-coarse:visible pointer-coarse:size-4" />
        </span>
      ) : (
        <>
          <span aria-hidden="true" className="grid size-4 place-items-center">
            <StarIcon className="col-start-1 row-start-1 size-4 group-hover/favorites:invisible group-focus-visible/toggle:invisible pointer-coarse:hidden" />
            <ChevronIcon className="invisible col-start-1 row-start-1 size-4 rotate-180 group-hover/favorites:visible group-focus-visible/toggle:visible pointer-coarse:visible" />
          </span>
          {count} {count === 1 ? "Favorito" : "Favoritos"}
        </>
      )}
    </button>
  );
}
