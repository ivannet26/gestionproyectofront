import { createElement } from "react";
import { getIcon } from "../../icons/icon-catalog";

function resolveColor(value?: string | null): string {
  if (!value) return "#525252";
  return /^[a-z]+-(50|[1-9]00|950)$/.test(value)
    ? `var(--color-${value})`
    : value;
}

export default function TaskStateBadge({
  name,
  icon,
  color,
  variant = "default",
}: {
  name: string;
  icon?: string | null;
  color?: string | null;
  variant?: "default" | "transparent";
}) {
  const resolvedColor = resolveColor(color);
  const isTransparent = variant === "transparent";

  return (
    <span
      style={
        isTransparent
          ? { color: resolvedColor }
          : { backgroundColor: resolvedColor }
      }
      className={`inline-flex min-w-0 max-w-full items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium ${
        isTransparent ? "bg-transparent" : "text-neutral-100"
      }`}
    >
      {createElement(getIcon(icon), {
        className: "size-3.5 shrink-0",
        fill: true,
      })}
      <span
        className={`truncate uppercase ${
          isTransparent ? "text-neutral-700 dark:text-neutral-200" : ""
        }`}
      >
        {name}
      </span>
    </span>
  );
}
