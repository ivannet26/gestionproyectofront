import type { HTMLAttributes } from "react";
import { avatarFor } from "./avatarUtils";
import { initialColor } from "../../../utils/initialColor";

const avatarSizes = {
  xxs: "size-4 text-[8px]",
  xs: "size-5 text-[9px]",
  sm: "size-6 text-xs",
  md: "size-7 text-xs",
  lg: "size-8 text-sm",
  xl: "size-9 text-base",
} as const;

type AvatarSize = keyof typeof avatarSizes;

interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  size?: AvatarSize;
}

export default function Avatar({
  name,
  size = "md",
  className = "",
  ...props
}: AvatarProps) {
  const initials = avatarFor(name);

  return (
    <span
      {...props}
      className={`inline-flex shrink-0 items-center justify-center align-middle rounded-full font-semibold select-none text-neutral-100 ${initialColor(
        name,
      )} ${avatarSizes[size]} ${className}`}
    >
      <svg viewBox="0 0 100 100" className="size-full">
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="alphabetic"
          dy="0.35em"
          fill="currentColor"
          className="uppercase font-semibold"
          style={{ fontSize: "48px" }}
        >
          {initials}
        </text>
      </svg>
    </span>
  );
}
