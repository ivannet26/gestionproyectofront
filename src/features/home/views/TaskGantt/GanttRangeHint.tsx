import type { ReactNode } from "react";

export default function GanttRangeHint({
  x,
  y,
  width,
  children,
}: {
  x: number;
  y: number;
  width: number;
  children: ReactNode;
}) {
  // Grow toward the interior even when the active endpoint is outside the viewport.
  const anchor = Math.min(Math.max(4, x), width - 4);
  const fromRight = anchor > width / 2;
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute z-30 w-max max-w-full -translate-y-full truncate rounded-lg bg-neutral-800 px-2 py-1 text-xs leading-4 tabular-nums text-white dark:bg-neutral-200 dark:text-neutral-900"
      style={{
        left: fromRight ? undefined : anchor,
        right: fromRight ? width - anchor : undefined,
        top: y,
        maxWidth: Math.max(0, (fromRight ? anchor : width - anchor) - 4),
      }}
    >
      {children}
    </span>
  );
}
