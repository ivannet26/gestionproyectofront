import RelationIcon from "../../../../shared/icons/RelationIcon";

export default function TaskRelations() {
  return (
    <section className="mt-6 min-w-0">
      <div className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900">
        <RelationIcon className="size-4 shrink-0" />
        <span className="truncate">Relaciones</span>
      </div>
    </section>
  );
}
