import type { ComponentType, InputHTMLAttributes } from "react";
import type { IconProps } from "../../icons/types";
import { CONTROL_ICON, CONTROL_SIZES, type ControlSize } from "../controlStyles";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: ControlSize;
  icon?: ComponentType<IconProps>;
}

export default function Input({
  className = "",
  size = "sm",
  icon: Icon,
  ...props
}: InputProps) {
  const base =
    "w-full rounded-md border border-neutral-200 text-neutral-700 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-(--accent-btn-hover) focus:ring-offset-1 focus:ring-offset-(--accent-btn) dark:border-neutral-700 dark:text-neutral-100 dark:placeholder:text-neutral-400";

  if (!Icon) {
    return <input className={`${base} ${CONTROL_SIZES[size]} ${className}`} {...props} />;
  }

  const icon = CONTROL_ICON[size];

  return (
    <div className="relative">
      <Icon
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-500 dark:text-neutral-400 ${icon.left} ${icon.icon}`}
      />
      <input className={`${base} ${icon.input} ${className}`} {...props} />
    </div>
  );
}
