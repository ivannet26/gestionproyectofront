import Skeleton from "../../../../../shared/components/Skeleton/Skeleton";

const ROWS = Array.from({ length: 12 }, (_, index) => index);

export default function TaskTableSkeleton() {
  return (
    <div aria-busy="true">
      <div className="flex items-center gap-2 p-3">
        <Skeleton className="size-4 w-30" />
      </div>
      <div className="pl-8">
        {ROWS.map((row) => (
          <div
            key={row}
            className="flex items-center gap-4 border-b border-neutral-100 px-3 py-2.5 dark:border-neutral-800"
          >
            <Skeleton className="size-4" />
            <Skeleton className="size-3.5 w-60" />
          </div>
        ))}
      </div>
    </div>
  );
}
