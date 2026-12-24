import Avatar from "../../../../shared/components/Avatar/Avatar";
import BuildingIcon from "../../../../shared/icons/BuildingIcon";
import FolderIcon from "../../../../shared/icons/FolderIcon";
import XIcon from "../../../../shared/icons/actions/XIcon";
import ChevronIcon from "../../../../shared/icons/nav/ChevronIcon";
import SlashIcon from "../../../../shared/icons/nav/SlashIcon";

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
      <div className="flex min-w-0 items-center gap-1 text-sm text-neutral-500 dark:text-neutral-400">
        {areaName && (
          <>
            <span className="flex items-center gap-1.5">
              <Avatar
                name={areaName.slice(0, 1)}
                size="xxs"
                className="rounded-sm"
              />
              <span className="truncate">{areaName}</span>
            </span>
            <SlashIcon className="size-4 shrink-0 text-neutral-200 dark:text-neutral-600" />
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
        className="rounded-full p-1 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
      >
        <XIcon className="size-4" />
      </button>
    </header>
  );
}
