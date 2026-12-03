import Skeleton from "../../../../shared/components/Skeleton/Skeleton";

const ROWS = Array.from({ length: 6 }, (_, index) => index);

export default function RecentTasksSkeleton() {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0" aria-busy="true">
      {ROWS.map((row) => (
        <li key={row} className="flex items-center gap-2 rounded-lg px-2 py-1.5">
          <Skeleton className="size-4 shrink-0" />
          <Skeleton className="h-3 w-30" />
        </li>
      ))}
    </ul>
  );
}
