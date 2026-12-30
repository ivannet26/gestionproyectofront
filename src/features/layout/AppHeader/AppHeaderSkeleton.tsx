import Skeleton from "../../../shared/components/Skeleton/Skeleton";
import HeaderFavoritesSkeleton from "./HeaderFavorites/HeaderFavoritesSkeleton";

export default function AppHeaderSkeleton() {
  return (
    <header
      className="flex h-9 shrink-0 items-center justify-between gap-2 px-1"
      aria-busy="true"
    >
      <HeaderFavoritesSkeleton />
      <div className="flex shrink-0 items-center gap-1">
        <Skeleton className="size-7 rounded-lg" />
        <Skeleton className="size-7 rounded-lg" />
      </div>
    </header>
  );
}
