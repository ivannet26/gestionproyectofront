import type { SelectHTMLAttributes } from "react";
import ChevronDownIcon from "../../icons/nav/ChevronIcon";
import { CONTROL_SIZES, type ControlSize } from "../controlStyles";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  inputSize?: ControlSize;
}

export default function Select({
  className = "",
  children,
  inputSize = "sm",
  ...props
}: SelectProps) {
  return (
    <div className="relative">
      <select
        className={`w-full cursor-pointer appearance-none rounded-md border border-neutral-200 bg-white pr-7 text-neutral-700 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 ${CONTROL_SIZES[inputSize]} ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-neutral-500 dark:text-neutral-400" />
    </div>
  );
}
