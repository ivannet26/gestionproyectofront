import type { MouseEvent, ReactNode } from "react";
import { Link, useNavigate, type NavigateFunction } from "react-router";

interface TaskPanelProps {
  title: string;
  to: string;
  loading: boolean;
  children: ReactNode;
}

function handlePanelClick(
  event: MouseEvent<HTMLElement>,
  to: string,
  navigate: NavigateFunction,
) {
  const target = event.target as HTMLElement;
  if (target.closest("a, button")) return;
  navigate(to);
}

export default function TaskPanel({
  title,
  to,
  loading,
  children,
}: TaskPanelProps) {
  const navigate = useNavigate();

  return (
    <section
      aria-busy={loading || undefined}
      onClick={(event) => handlePanelClick(event, to, navigate)}
      className="flex min-h-80 cursor-pointer flex-col rounded-xl border border-neutral-200 bg-white p-4 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-800"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link
          to={to}
          className="text-sm font-medium text-neutral-700 dark:text-neutral-200"
        >
          {title}
        </Link>
      </div>
      {children}
    </section>
  );
}
