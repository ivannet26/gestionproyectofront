import ChevronIcon from "../icons/nav/ChevronIcon";
import FlagIcon from "../icons/FlagIcon";
import StarIcon from "../icons/StarIcon";

interface BarToggleProps {
  bar: "favorites" | "priorities";
  collapsed: boolean;
  count?: number;
  onToggle: () => void;
}

export default function BarToggle({
  bar,
  collapsed,
  count,
  onToggle,
}: BarToggleProps) {
  const priorities = bar === "priorities";
  const Icon = priorities ? FlagIcon : StarIcon;
  const name = priorities ? "prioridades" : "favoritos";
  const action = (collapsed ? "Mostrar " : "Plegar ") + name;
  const label = priorities
    ? count === 1
      ? "Prioridad"
      : "Prioridades"
    : count === 1
      ? "Favorito"
      : "Favoritos";
  return (
    <button
      type="button"
      className="group/toggle inline-flex shrink-0 items-center gap-1.5 rounded-md bg-white px-2 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-600 aria-[expanded=false]:w-24 aria-[expanded=false]:justify-center aria-[expanded=false]:bg-transparent aria-[expanded=false]:py-0 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
      aria-label={action}
      title={action}
      data-bottom={priorities}
      aria-expanded={!collapsed}
      onClick={onToggle}
    >
      {collapsed ? (
        <span
          aria-hidden="true"
          className="grid h-3 w-full place-items-center pointer-coarse:h-7"
        >
          <span className="col-start-1 row-start-1 h-0.5 w-6 rounded-full bg-neutral-400 group-hover/bar:invisible group-focus-visible/toggle:invisible pointer-coarse:hidden dark:bg-neutral-500" />
          <ChevronIcon className="invisible col-start-1 row-start-1 size-3 group-data-[bottom=true]/toggle:rotate-180 group-hover/bar:visible group-focus-visible/toggle:visible pointer-coarse:visible pointer-coarse:size-4" />
        </span>
      ) : (
        <>
          <span aria-hidden="true" className="grid size-4 place-items-center">
            <Icon className="col-start-1 row-start-1 size-4 group-hover/bar:invisible group-focus-visible/toggle:invisible pointer-coarse:hidden" />
            <ChevronIcon className="invisible col-start-1 row-start-1 size-4 rotate-180 group-data-[bottom=true]/toggle:rotate-0 group-hover/bar:visible group-focus-visible/toggle:visible pointer-coarse:visible" />
          </span>
          {count} {label}
        </>
      )}
    </button>
  );
}
