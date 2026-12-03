import Skeleton from "../../shared/components/Skeleton/Skeleton";
import SkeletonCards from "../../shared/states/SkeletonCards/SkeletonCards";

export default function TeamDetailSkeleton() {
  return (
    <main
      id="main-content"
      className="min-h-full text-neutral-700 dark:text-neutral-100"
      aria-busy="true"
    >
      <div className="-mx-4 -mt-4 mb-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-4 px-4 py-3">
          <Skeleton className="size-7 rounded-lg" />
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="flex items-center justify-between pb-4">
        <Skeleton className="h-4 w-30" />
        <Skeleton className="h-7 w-50 rounded-md" />
      </div>
      <SkeletonCards count={6} />
    </main>
  );
}
