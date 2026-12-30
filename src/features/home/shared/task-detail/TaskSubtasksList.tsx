import VectorIcon from "../../../../shared/icons/VectorIcon";

interface TaskSubtasksListProps {
  summary: { completed: number; total: number };
}

export default function TaskSubtasksList({ summary }: TaskSubtasksListProps) {
  const pending = summary.total - summary.completed;

  return (
    <section className="pt-1">
      <div className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900">
        <VectorIcon className="size-4 shrink-0" />
        <span>Subtareas</span>
        {summary.total > 0 && (
          <span className="text-neutral-500 dark:text-neutral-400">
            {pending} sin resolver
          </span>
        )}
      </div>
    </section>
  );
}
