import Skeleton from "../../shared/components/Skeleton/Skeleton";
import SkeletonCards from "../../shared/states/SkeletonCards/SkeletonCards";

export default function TeamDetailSkeleton() {
  return (
    <main
      id="main-content"
      className="flex h-full min-w-0 flex-col overflow-hidden text-neutral-700 dark:text-neutral-100"
      aria-busy="true"
    >
      <div className="border-b border-neutral-200 px-3 dark:border-neutral-800">
        <div className="flex items-center gap-4 py-3">
          <Skeleton className="size-7 rounded-lg" />
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="flex items-center justify-between pb-4">
          <Skeleton className="h-4 w-30" />
          <Skeleton className="h-7 w-50 rounded-lg" />
        </div>
        <SkeletonCards count={6} />
      </div>
    </main>
  );
}
