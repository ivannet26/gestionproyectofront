import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

const KEY = "section-nav-width";
const DEFAULT = 256;
const MIN = 192;
const MAX = 384;
const clamp = (value: number) => Math.min(MAX, Math.max(MIN, value));

function readWidth() {
  try {
    const value = Number(localStorage.getItem(KEY));
    if (value >= MIN && value <= MAX) return value;
  } catch {
    return DEFAULT;
  }
  return DEFAULT;
}

export function useSectionNavWidth() {
  const [width, setWidth] = useState(readWidth);
  const drag = useRef<{ x: number; width: number } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, String(width));
    } catch {
      return;
    }
  }, [width]);

  const start = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      event.preventDefault();
      drag.current = { x: event.clientX, width };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [width],
  );

  const move = useCallback((event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    setWidth(clamp(drag.current.width + event.clientX - drag.current.x));
  }, []);

  const stop = useCallback(() => {
    drag.current = null;
  }, []);

  return { width, start, move, stop };
}
