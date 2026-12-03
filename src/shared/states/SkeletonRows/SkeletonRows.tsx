import Skeleton from "../../components/Skeleton/Skeleton";

export default function SkeletonRows({ count = 8 }: { count?: number }) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
      aria-busy="true"
    >
      {Array.from({ length: count }, (_, row) => (
        <div
          key={row}
          className="flex items-center gap-4 border-b border-neutral-200 px-3 py-2 last:border-b-0 dark:border-neutral-800"
        >
          <Skeleton className="h-3 w-4" />
          <Skeleton className="h-3 w-40" />
        </div>
      ))}
    </div>
  );
}
