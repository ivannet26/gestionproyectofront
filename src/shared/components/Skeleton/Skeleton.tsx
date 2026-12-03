import type { CSSProperties } from "react";

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
}

export default function Skeleton({ className = "", style }: SkeletonProps) {
  const hasRadius = className.includes("rounded");

  return (
    <div
      aria-hidden="true"
      style={style}
      className={`bg-neutral-200/50 dark:bg-neutral-800/50 ${hasRadius ? "" : "rounded"} ${className}`.trim()}
    />
  );
}
