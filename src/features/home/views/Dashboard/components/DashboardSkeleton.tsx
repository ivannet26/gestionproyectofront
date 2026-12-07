import Skeleton from "../../../../../shared/components/Skeleton/Skeleton";

export default function DashboardSkeleton() {
  return (
    <div aria-busy="true">
      <div className="grid grid-cols-2 gap-2 @2xl:grid-cols-5">
        {["projects", "progress", "pending", "overdue", "blocked"].map((key) => (
          <div
            key={key}
            className="space-y-2 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
          >
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 @3xl:grid-cols-12">
        {["@3xl:col-span-7", "@3xl:col-span-5"].map((col) => (
          <div key={col} className={col}>
            <Skeleton className="h-52 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
