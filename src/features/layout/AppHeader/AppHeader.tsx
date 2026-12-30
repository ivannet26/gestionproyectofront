import { Link } from "react-router";
import FlagIcon from "../../../shared/icons/FlagIcon";
import CalendarIcon from "../../../shared/icons/CalendarIcon";
import HeaderFavorites from "./HeaderFavorites/HeaderFavorites";
import AppHeaderSkeleton from "./AppHeaderSkeleton";

interface AppHeaderProps {
  isLoading?: boolean;
}

export default function AppHeader({ isLoading = false }: AppHeaderProps) {
  if (isLoading) return <AppHeaderSkeleton />;

  return (
    <header className="flex h-9 shrink-0 items-center justify-between gap-2 px-1">
      <HeaderFavorites />
      <div className="flex shrink-0 items-center gap-1">
        <Link
          to="/mis-tareas/prioridades"
          aria-label="Prioridades"
          className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-150 dark:text-neutral-400 dark:hover:bg-neutral-800"
        >
          <FlagIcon className="size-4" />
        </Link>
        <Link
          to="/mis-tareas/hoy-con-retraso"
          aria-label="Hoy con retraso"
          className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-150 dark:text-neutral-400 dark:hover:bg-neutral-800"
        >
          <CalendarIcon className="size-4" />
        </Link>
      </div>
    </header>
  );
}
