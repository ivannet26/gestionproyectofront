import type { SelectHTMLAttributes } from "react";
import ChevronDownIcon from "../../icons/nav/ChevronIcon";
import { CONTROL_SIZES, type ControlSize } from "../controlStyles";

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  size?: ControlSize;
}

export default function Select({
  className = "",
  children,
  size = "sm",
  ...props
}: SelectProps) {
  return (
    <div className="relative">
      <select
        className={`w-full cursor-pointer appearance-none rounded-md border border-neutral-200 pr-7 text-neutral-700 focus:outline-none focus:ring-1 focus:ring-(--accent-btn-hover) focus:ring-offset-1 focus:ring-offset-(--accent-btn) dark:border-neutral-700 dark:text-neutral-100 ${CONTROL_SIZES[size]} ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-neutral-500 dark:text-neutral-400" />
    </div>
  );
}
