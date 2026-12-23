import type { ComponentType, ReactNode } from "react";
import type { IconProps } from "../../icons/types";

interface EmptyStateProps {
  icon: ComponentType<IconProps>;
  title: string;
  description?: string;
  actions?: ReactNode;
  style?: "small" | "normal" | "large";
}

const SIZES = {
  small: "size-16",
  normal: "size-24",
  large: "size-32",
};

function EmptyState({
  icon: Icon,
  title,
  description,
  actions,
  style = "normal",
}: EmptyStateProps) {
  const small = style === "small";

  return (
    <div
      role="status"
      className="flex flex-1 flex-col items-center justify-center gap-3 px-2.5 py-8 text-center"
    >
      <span className="text-neutral-600 dark:text-neutral-400">
        <Icon className={SIZES[style]} fill={false} />
      </span>
      <h2 className="m-0 text-lg text-neutral-700 dark:text-neutral-200 leading-none">
        {title}
      </h2>
      {description && (
        <p
          className={`m-0 max-w-80 ${
            small ? "text-xs" : "text-sm"
          } text-neutral-500 dark:text-neutral-400`}
        >
          {description}
        </p>
      )}
      {actions && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
          {actions}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
