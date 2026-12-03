import Skeleton from "../../../../shared/components/Skeleton/Skeleton";

export default function TaskDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-0 flex-1 divide-x divide-neutral-200 overflow-hidden dark:divide-neutral-800 max-md:flex-col max-md:divide-x-0 max-md:divide-y"
    >
      <div className="min-w-0 flex-[3] space-y-4 overflow-y-auto p-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="size-4" />
            <Skeleton className="h-3.5 w-20" />
          </div>
          <Skeleton className="h-6.5 w-[55%]" />
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-2 border-y border-neutral-200 py-3 dark:border-neutral-800">
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2 px-2 py-1">
                <Skeleton className="h-3.5 w-[70px]" />
                <Skeleton className="h-5 w-[110px] rounded-md" />
              </div>
            ))}
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2 px-2 py-1">
                <Skeleton className="h-3.5 w-[70px]" />
                <Skeleton className="h-5 w-[110px] rounded-md" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-neutral-200 p-2.5 dark:border-neutral-800">
          <Skeleton className="h-12 w-full" />
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-2">
            <Skeleton className="size-3.5" />
            <Skeleton className="h-3.5 w-[70px]" />
          </div>
          <div className="space-y-1">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-md py-2 pr-2 pl-4"
              >
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="min-w-0 flex-[2] p-4 max-md:hidden">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
          <Skeleton className="h-3.5 w-15" />
          <Skeleton className="h-3.5 w-10" />
        </div>
        <div className="space-y-4 pt-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-45" />
              <Skeleton className="h-3 w-15" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
