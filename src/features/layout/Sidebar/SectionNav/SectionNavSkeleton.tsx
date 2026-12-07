import Skeleton from "../../../../shared/components/Skeleton/Skeleton";

const rows = [
  "w-32",
  "w-44",
  "w-24",
  "w-36",
  "w-28",
  "w-40",
  "w-36",
  "w-44",
  "w-24",
  "w-36",
  "w-28",
  "w-40",
  "w-32",
  "w-44",
  "w-30",
  "w-36",
];

export default function SectionNavSkeleton() {
  return (
    <div className="flex flex-col gap-0.5" aria-busy="true">
      {rows.map((width, index) => (
        <div key={index} className="flex items-center gap-2 px-2 py-1.5">
          <Skeleton className="h-4 w-4" />
          <Skeleton className={`h-3.5 ${width}`} />
        </div>
      ))}
    </div>
  );
}
