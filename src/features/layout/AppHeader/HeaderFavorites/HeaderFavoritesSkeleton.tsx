import Skeleton from "../../../../shared/components/Skeleton/Skeleton";

export default function HeaderFavoritesSkeleton() {
  return (
    <div className="flex min-w-0 items-center gap-1" aria-busy="true">
      <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-2 py-1.5 dark:border-neutral-800 dark:bg-neutral-950">
        <Skeleton className="size-3.5 rounded" />
        <Skeleton className="h-3 w-16 rounded" />
      </div>
      <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-2 py-1.5 dark:border-neutral-800 dark:bg-neutral-950">
        <Skeleton className="size-3.5 rounded" />
        <Skeleton className="h-3 w-20 rounded" />
      </div>
    </div>
  );
}
