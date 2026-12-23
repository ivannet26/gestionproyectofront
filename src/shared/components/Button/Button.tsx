import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CONTROL_SIZES, type ControlSize } from "../controlStyles";

type ButtonVariant = "primary" | "secondary";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary:
    "text-neutral-800 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-800",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ControlSize;
}

function Button({
  children,
  className = "",
  variant = "primary",
  size = "sm",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-md font-medium disabled:cursor-not-allowed disabled:opacity-50 ${CONTROL_SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
