import { createPortal } from "react-dom";
import { headerGeometry } from "./ganttGeometry";
import type { GanttState } from "./ganttGeometry";

export default function GanttTimeGrid({ state, host, height }: { state: GanttState; host: HTMLElement | null; height: number }) {
  if (!host) return null;
  const bands = headerGeometry(state);
  const cells = bands.at(-1)?.cells ?? [];
  const periodEnds = new Set(state._scales?.rows[0]?.cells.map(cell => cell.date.getTime()));
  const rowHeight = state.cellHeight ?? 40, first = Math.floor(state.scrollTop / rowHeight);
  const last = Math.min(state._tasks.length, Math.floor((state.scrollTop + height) / rowHeight));
  return createPortal(<div aria-hidden="true" className="pointer-events-none absolute inset-0">
    {cells.map(cell => <div key={cell.key} data-gantt-grid-start={cell.start} data-gantt-grid-end={cell.end} data-weekend={cell.weekend || undefined} data-period-edge={periodEnds.has(cell.end) || undefined} className="absolute inset-y-0 border-r border-dashed border-neutral-200/70 data-[period-edge]:border-solid data-[period-edge]:border-neutral-300/85 data-[weekend]:bg-neutral-50 dark:border-neutral-700/65 dark:data-[period-edge]:border-neutral-600 dark:data-[weekend]:bg-neutral-800/40" style={{ left: cell.left + state.scrollLeft, width: cell.width }}/>) }
    {Array.from({ length: Math.max(0, last - first) }, (_, index) => <div key={first + index} className="absolute inset-x-0 border-b border-neutral-200/45 dark:border-neutral-700/40" style={{ top: (first + index + 1) * rowHeight - 1 }}/>) }
  </div>, host);
}
