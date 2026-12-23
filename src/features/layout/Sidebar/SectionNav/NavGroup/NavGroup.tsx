import { useState } from "react";
import type { ReactNode } from "react";
import ChevronIcon from "../../../../../shared/icons/nav/ChevronIcon";

interface NavGroupProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  action?: ReactNode;
}

export default function NavGroup({
  title,
  children,
  defaultOpen,
  action,
}: NavGroupProps) {
  const [open, setOpen] = useState(defaultOpen ?? true);

  return (
    <div className="my-4">
      {defaultOpen === undefined ? (
        <p className="mb-1 px-2 text-xs text-neutral-500 dark:text-neutral-300">
          {title}
        </p>
      ) : (
        <div className="group mb-1 h-7 flex items-center gap-1 rounded-lg px-2 py-1.5 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 [&:has(.nav-action:hover)]:bg-transparent dark:[&:has(.nav-action:hover)]:bg-transparent">
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs"
          >
            <span className="font-medium">{title}</span>
            <ChevronIcon
              fill
              className={`size-2.5 shrink-0 transition-transform ${open ? "" : "-rotate-90"}`}
            />
          </button>
          {action}
        </div>
      )}

      {open && children}
    </div>
  );
}
