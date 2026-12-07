import { Link } from "react-router";
import FlagIcon from "../../../shared/icons/FlagIcon";
import SidebarIcon from "../../../shared/icons/SidebarIcon";
import CalendarIcon from "../../../shared/icons/CalendarIcon";

interface AppHeaderProps {
  onToggleNav: () => void;
}

export default function AppHeader({ onToggleNav }: AppHeaderProps) {
  const iconButton =
    "inline-flex items-center justify-center rounded-md p-1 text-neutral-500 hover:bg-neutral-200 dark:text-neutral-400 dark:hover:bg-neutral-800";

  return (
    <header className="flex h-8 shrink-0 items-center justify-between">
      <button
        type="button"
        onClick={onToggleNav}
        aria-label="Alternar navegación"
        className={iconButton}
      >
        <SidebarIcon className="size-4 shrink-0" />
      </button>

      <nav className="flex gap-1">
        <Link
          to="/mis-tareas/hoy-con-retraso"
          title="Hoy y con retraso"
          className={iconButton}
        >
          <CalendarIcon className="size-4 shrink-0" />
        </Link>
        <Link
          to="/mis-tareas/prioridades"
          aria-label="Mis prioridades"
          title="Prioridades"
          className={iconButton}
        >
          <FlagIcon className="size-4 shrink-0" />
        </Link>
      </nav>
    </header>
  );
}
