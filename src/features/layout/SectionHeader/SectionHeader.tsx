import type { ReactNode } from "react";

export default function SectionHeader({
  title,
  action,
  children,
}: {
  title: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="-mx-3 -mt-3 mb-3 border-b border-neutral-200 dark:border-neutral-800">
      <div className="flex min-h-12 min-w-0 items-center justify-between gap-4 py-2 pl-4 pr-2.5">
        <div className="min-w-0 text-sm font-medium text-neutral-700 dark:text-neutral-100">
          {title}
        </div>
        {action}
      </div>
      {children && <div className="flex gap-2 px-4">{children}</div>}
    </header>
  );
}
