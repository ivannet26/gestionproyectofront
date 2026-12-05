import type { ReactNode } from "react";

interface NavGroupProps {
  title: string;
  children: ReactNode;
}

export default function NavGroup({ title, children }: NavGroupProps) {
  return (
    <div className="my-3">
      <p className="m-0 mb-2 px-2 text-xs text-neutral-500 dark:text-neutral-300">
        {title}
      </p>
      {children}
    </div>
  );
}
