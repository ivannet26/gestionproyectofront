import type { HTMLAttributes } from "react";
import { avatarFor } from "./avatarUtils";
import { initialColor } from "../../../utils/initialColor";

const avatarSizes = {
  xxs: "size-4",
  xs: "size-5",
  sm: "size-6",
  md: "size-7",
  lg: "size-8",
  xl: "size-9",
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
  return (
    <span
      {...props}
      className={`inline-flex shrink-0 items-center justify-center align-middle rounded-full font-semibold uppercase select-none text-neutral-100 ${initialColor(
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
          style={{ fontSize: "48px" }}
        >
          {avatarFor(name)}
        </text>
      </svg>
    </span>
  );
}
