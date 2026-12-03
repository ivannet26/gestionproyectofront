import Skeleton from "../../components/Skeleton/Skeleton";

interface SkeletonCardsProps {
  count?: number;
}

export default function SkeletonCards({ count = 12 }: SkeletonCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: count }, (_, index) => (
        <article
          key={index}
          className="flex flex-col rounded-2xl border border-neutral-200 dark:border-neutral-800"
        >
          <div className="p-2 pt-1">
            <Skeleton className="aspect-square w-full rounded-xl" />
          </div>

          <div className="flex flex-col gap-2 p-4">
            <Skeleton className="h-3 w-[95%]" />
            <Skeleton className="h-3 w-[85%]" />
          </div>
        </article>
      ))}
    </div>
  );
}
