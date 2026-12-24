export type ControlSize = "base" | "sm" | "xs";

export const CONTROL_SIZES: Record<ControlSize, string> = {
  base: "px-3 py-1.5 text-sm",
  sm: "px-2.5 py-1.5 text-xs",
  xs: "px-2.5 py-1 text-xs",
};

export const CONTROL_ICON: Record<
  ControlSize,
  { icon: string; left: string; input: string }
> = {
  base: { icon: "size-4", left: "left-3", input: "pl-9 pr-3 py-1.5 text-sm" },
  sm: { icon: "size-4", left: "left-2.5", input: "pl-8 pr-2.5 py-1.5 text-xs" },
  xs: { icon: "size-3.5", left: "left-2", input: "pl-7 pr-2.5 py-1 text-xs" },
};
