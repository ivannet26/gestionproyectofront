import type { IconProps } from "../types";

export function ChevronIcon({ className, fill }: IconProps) {
  if (fill) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
      >
        <path d="M10.45 15.15a2.2 2.2 0 0 0 3.1 0l4.75-4.75c1.02-1.02.3-2.76-1.14-2.76H6.84c-1.44 0-2.16 1.74-1.14 2.76l4.75 4.75z" />{" "}
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m7 10 5 5 5-5" />
    </svg>
  );
}

export default ChevronIcon;
