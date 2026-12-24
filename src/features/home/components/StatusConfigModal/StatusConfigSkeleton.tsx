import Skeleton from "../../../../shared/components/Skeleton/Skeleton";

export function StatusConfigSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-5">
      {[0, 1, 2].map((g) => (
        <section key={g} className="grid gap-2">
          <div className="px-3">
            <Skeleton className="h-3.5 w-20" />
          </div>
          <div className="grid gap-1.5">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="flex h-8 items-center gap-2 rounded-lg border border-neutral-200 px-2.5 dark:border-neutral-800"
              >
                <Skeleton className="size-4 rounded-full" />
                <Skeleton className="h-3 w-28" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
