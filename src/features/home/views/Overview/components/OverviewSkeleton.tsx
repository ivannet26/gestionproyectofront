import Skeleton from "../../../../../shared/components/Skeleton/Skeleton";

const CARDS = [0, 1, 2, 3];
const TABLE_ROWS = [0, 1, 2];

export default function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((card) => (
          <div
            key={card}
            className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <Skeleton className="h-3 w-[45%]" />
            <div className="my-3">
              <Skeleton className="h-5 w-[55%]" />
            </div>
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900 lg:col-span-8">
          <Skeleton className="h-3.5 w-35" />
          <div className="mt-3">
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900 lg:col-span-4">
          <Skeleton className="h-3.5 w-35" />
          <div className="mt-3">
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <Skeleton className="h-3.5 w-40" />
        <div className="mt-3 flex flex-col gap-2">
          {TABLE_ROWS.map((row) => (
            <Skeleton key={row} className="h-8 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
