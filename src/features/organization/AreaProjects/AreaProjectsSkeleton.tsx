import Skeleton from "../../../shared/components/Skeleton/Skeleton";
import AreaProjectsTable from "./AreaProjectsTable";

const CARDS = [0, 1, 2, 3];

export default function AreaProjectsSkeleton() {
  return (
    <div aria-busy="true">
      <div className="mb-6">
        <div className="mb-3">
          <Skeleton className="h-4 w-30" />
        </div>
        <div className="flex gap-4 overflow-hidden pb-2">
          {CARDS.map((card) => (
            <div
              key={card}
              className="flex w-44 shrink-0 flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="mb-2 flex items-center justify-between">
                <Skeleton className="size-4" />
                <Skeleton className="size-4" />
              </div>
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-2.5 w-[45%]" />
            </div>
          ))}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Skeleton className="h-7 w-50 rounded-md" />
        <Skeleton className="h-7 w-[130px] rounded-md" />
        <Skeleton className="h-7 w-[130px] rounded-md" />
      </div>

      <AreaProjectsTable projects={[]} isLoading={true} />
    </div>
  );
}
