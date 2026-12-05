import Skeleton from "../../../../shared/components/Skeleton/Skeleton";

const SKELETON_WIDTHS = ["w-28", "w-22", "w-33", "w-24", "w-30", "w-26"];

export default function SidebarHighlightsSkeleton() {
  return (
    <>
      {SKELETON_WIDTHS.map((widthClass, index) => (
        <li
          key={index}
          className="flex shrink-0 items-center bg-neutral-100 dark:bg-neutral-950"
        >
          <Skeleton className={`h-7 rounded-md ${widthClass}`} />
        </li>
      ))}
    </>
  );
}
