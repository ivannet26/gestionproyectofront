import Skeleton from "../../../shared/components/Skeleton/Skeleton";

interface PublicationSkeletonProps {
  count?: number;
}

export default function PublicationSkeleton({
  count = 8,
}: PublicationSkeletonProps) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      aria-busy="true"
    >
      {Array.from({ length: count }, (_, index) => (
        <article
          key={index}
          className="flex h-70 flex-col rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <div className="flex flex-col text-left">
            <Skeleton className="size-8 rounded-full" />
            <div className="mt-2.5">
              <Skeleton className="h-3 w-[45%]" />
            </div>
            <div className="mt-1.5 flex flex-col gap-1">
              <Skeleton className="h-4 w-[90%]" />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Skeleton className="h-5 w-14" />
              <Skeleton className="h-5 w-18" />
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 dark:border-neutral-800/60">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3 w-11" />
              <Skeleton className="h-3 w-[54px]" />
            </div>
            <Skeleton className="h-6.5 w-[82px] rounded-md" />
          </div>
        </article>
      ))}
    </div>
  );
}
