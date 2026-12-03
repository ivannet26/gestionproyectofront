import { useLayoutEffect, useMemo, useRef, useState } from "react";

import { ganttColumnChoices, ganttFieldsButtonWidth, ganttNameColumn } from "./ganttColumns";
import type { GanttColumnId } from "./ganttColumns";

export function useGanttLayout() {
  const canvas = useRef<HTMLDivElement>(null);
  const [canvasWidth, setCanvasWidth] = useState(0);
  const [chosen, setChosen] = useState<Set<GanttColumnId> | null>(null);
  const [preferredWidth, setPreferredWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const viewport = canvas.current;
    if (!viewport) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setCanvasWidth(Math.round(viewport.clientWidth));
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  const visible = useMemo(() => chosen ?? new Set<GanttColumnId>(["gmStateName"]), [chosen]);
  const columnsWidth =
    ganttNameColumn.width + ganttFieldsButtonWidth +
    ganttColumnChoices.reduce(
      (total, column) => total + (visible.has(column.id) ? column.width : 0),
      0,
    );
  const available = Math.max(440, canvasWidth);
  const gridWidth = Math.max(
    220,
    Math.min(preferredWidth ?? Math.min(columnsWidth, Math.floor(available * 0.7)), available - 220),
  );
  function toggle(id: GanttColumnId) {
    setChosen((current) => {
      const next = new Set(current ?? visible);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  return {
    canvas,
    visible,
    gridWidth,
    toggle,
    canvasWidth,
    available,
    setPreferredWidth,
  };
}
