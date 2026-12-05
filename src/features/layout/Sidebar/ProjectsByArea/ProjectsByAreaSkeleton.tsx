import Skeleton from "../../../../shared/components/Skeleton/Skeleton";

export default function ProjectsByAreaSkeleton() {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0" aria-busy="true">
      {[0, 1].map((area) => (
        <li key={area} className="min-w-0">
          <div className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5">
            <Skeleton className="size-5 shrink-0 rounded-md" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <ul className="m-0 ml-4 mt-1 flex list-none flex-col gap-1 p-0">
            {[0, 1, 2].map((project) => (
              <li
                key={project}
                className="flex min-w-0 items-center gap-2 rounded-md px-2 py-1.5"
              >
                <Skeleton className="size-4 shrink-0" />
                <Skeleton className="h-3 w-3/4" />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
