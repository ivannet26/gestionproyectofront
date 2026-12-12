import type { InputHTMLAttributes } from "react";
import { CONTROL_SIZES, type ControlSize } from "../controlStyles";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  inputSize?: ControlSize;
}

export default function Input({
  className = "",
  inputSize = "sm",
  ...props
}: InputProps) {
  return (
    <input
      className={`w-full rounded-md border border-neutral-200 text-neutral-700 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-(--accent-btn-hover) focus:ring-offset-1 focus:ring-offset-(--accent-btn) dark:border-neutral-700 dark:text-neutral-100 dark:placeholder:text-neutral-400 ${CONTROL_SIZES[inputSize]} ${className}`}
      {...props}
    />
  );
}
