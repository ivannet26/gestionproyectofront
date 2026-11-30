import type { HTMLAttributes } from "react";
import { avatarFor } from "./avatarUtils";
import { initialColor } from "../../../utils/initialColor";

const avatarSizes = {
  xxs: "size-4 text-[8px]",
  xs: "size-5 text-[10px]",
  sm: "size-6 text-[10px]",
  md: "size-7 text-xs",
  lg: "size-8 text-xs",
  xl: "size-9 text-xs",
} as const;

type AvatarSize = keyof typeof avatarSizes;

interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  size?: AvatarSize;
  className?: string;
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
      className={`inline-flex shrink-0 items-center justify-center align-middle font-medium leading-none text-neutral-100 ${initialColor(name)} ${avatarSizes[size]} ${className}`}
    >
      {avatarFor(name)}
    </span>
  );
}
