import Avatar from "../../../../shared/components/Avatar/Avatar";
import type { SessionUser } from "../../../../core/interfaces/auth.interface";

export default function MyTasksToggle({
  user,
  active,
  onToggle,
}: {
  user: SessionUser | null;
  active: boolean;
  onToggle: () => void;
}) {
  if (!user) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={active ? "Ver todas las tareas" : "Ver solo mis tareas"}
      title={active ? "Ver todas las tareas" : "Ver solo mis tareas"}
      className={`inline-flex cursor-pointer items-center justify-center rounded-full border p-px ${
        active
          ? "border-neutral-300 dark:border-neutral-700"
          : "border-transparent"
      }`}
    >
      <Avatar name={user.name.slice(0, 1)} size="xs" className="rounded-full" />
    </button>
  );
}
