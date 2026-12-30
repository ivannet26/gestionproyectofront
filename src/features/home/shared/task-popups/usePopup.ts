import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";

type Placement = "bottom" | "right";

type PopupOptions = {
  placement?: Placement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  ignoreRefs?: Array<RefObject<HTMLElement | null>>;
};

export function usePopup(options?: Placement | PopupOptions) {
  const config = typeof options === "string" ? { placement: options } : options;
  const placement = config?.placement ?? "bottom";
  const controlled = typeof config?.open === "boolean";
  const onOpenChange = config?.onOpenChange;
  const ignoreRefs = config?.ignoreRefs;

  const [localOpen, setLocalOpen] = useState(false);
  const open = controlled ? (config?.open as boolean) : localOpen;
  const openRef = useRef(open);
  const controlledRef = useRef(controlled);
  const onOpenChangeRef = useRef(onOpenChange);
  const ignoreRefsRef = useRef(ignoreRefs);

  useEffect(() => {
    openRef.current = open;
    controlledRef.current = controlled;
    onOpenChangeRef.current = onOpenChange;
    ignoreRefsRef.current = ignoreRefs;
  });

  const setOpen = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(openRef.current) : next;
    if (!controlledRef.current) setLocalOpen(value);
    onOpenChangeRef.current?.(value);
  }, []);

  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const button = trigger.current;
    const node = panel.current;
    if (!open || !button || !node) return;

    function place() {
      if (!button || !node) return;
      const box = button.getBoundingClientRect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const panelWidth = node.offsetWidth;
      const panelHeight = node.offsetHeight;

      if (placement === "right") {
        const left = Math.min(box.right + 8, width - panelWidth - 8);
        const top = Math.max(8, Math.min(box.top, height - panelHeight - 8));
        node.style.left = `${Math.max(8, left)}px`;
        node.style.top = `${top}px`;
        return;
      }

      const left = Math.max(8, Math.min(box.left, width - panelWidth - 8));
      const below = height - box.bottom - 8;
      const above = box.top - 8;
      const down = below >= panelHeight || below >= above;
      const top = down ? box.bottom + 4 : box.top - panelHeight - 4;

      node.style.left = `${left}px`;
      node.style.top = `${Math.max(8, Math.min(top, height - panelHeight - 8))}px`;
    }

    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    window.addEventListener("resize", place);
    document.addEventListener("scroll", place, true);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      document.removeEventListener("scroll", place, true);
    };
  }, [open, placement]);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      if (trigger.current?.contains(target) || panel.current?.contains(target)) {
        return;
      }
      if (ignoreRefsRef.current?.some((ref) => ref.current?.contains(target))) {
        return;
      }
      setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, setOpen]);

  return { open, setOpen, trigger, panel };
}
