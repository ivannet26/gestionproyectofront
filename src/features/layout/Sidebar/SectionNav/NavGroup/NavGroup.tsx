import type { ReactNode } from "react";

interface NavGroupProps {
  title: string;
  children: ReactNode;
}

export default function NavGroup({ title, children }: NavGroupProps) {
  return (
    <div className="my-4">
      <p className="mb-1 px-2 text-xs text-neutral-500 dark:text-neutral-300">
        {title}
      </p>
      {children}
    </div>
  );
}
