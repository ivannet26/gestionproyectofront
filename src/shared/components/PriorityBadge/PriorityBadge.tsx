import FlagIcon from "../../icons/FlagIcon";
import { getPriority } from "./priorityMeta";

export default function PriorityBadge({
  priority,
  label,
}: {
  priority?: number | null;
  label?: string;
}) {
  const meta = getPriority(priority);

  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-200">
      <FlagIcon className={`size-4 shrink-0 ${meta.textClass}`} fill />
      <span className="truncate">{label ?? meta.label}</span>
    </span>
  );
}
