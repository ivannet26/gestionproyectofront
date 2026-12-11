import BuildingIcon from "../../../../shared/icons/BuildingIcon";
import FolderIcon from "../../../../shared/icons/FolderIcon";
import XIcon from "../../../../shared/icons/actions/XIcon";
import ChevronIcon from "../../../../shared/icons/nav/ChevronIcon";

interface TaskHeaderProps {
  areaName?: string;
  projectName: string;
  parentName?: string;
  onNavigateParent?: () => void;
  onClose: () => void;
}

export default function TaskHeader({
  areaName,
  projectName,
  parentName,
  onNavigateParent,
  onClose,
}: TaskHeaderProps) {
  return (
    <header className="flex h-11 w-full shrink-0 items-center justify-between border-b border-neutral-200 px-4 dark:border-neutral-800">
      <div className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
        {areaName && (
          <>
            <span className="flex items-center gap-1">
              <BuildingIcon className="size-4 shrink-0" />
              <span className="truncate">{areaName}</span>
            </span>
            <ChevronIcon className="size-4 shrink-0 -rotate-90 text-neutral-400" />
          </>
        )}
        <span className="flex min-w-0 items-center gap-1">
          <FolderIcon className="size-4 shrink-0" fill={false} />
          <span className="truncate font-medium text-neutral-700 dark:text-neutral-300">
            {projectName}
          </span>
        </span>
        {parentName && (
          <>
            <ChevronIcon className="size-4 shrink-0 -rotate-90 text-neutral-400" />
            <button
              type="button"
              onClick={onNavigateParent}
              className="truncate hover:text-neutral-800 dark:hover:text-neutral-100"
            >
              {parentName}
            </button>
          </>
        )}
      </div>
      <button
        type="button"
        aria-label="Cerrar modal"
        onClick={onClose}
        className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
      >
        <XIcon className="size-4" />
      </button>
    </header>
  );
}
