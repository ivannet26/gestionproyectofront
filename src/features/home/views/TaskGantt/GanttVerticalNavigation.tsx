import type { useGanttVerticalScroll } from "./useGanttVerticalScroll";

export default function GanttVerticalNavigation({ model }: { model: ReturnType<typeof useGanttVerticalScroll> }) {
  if (!model.maximum) return null;
  return <nav aria-label="Desplazamiento vertical del Gantt" className="flex shrink-0 items-center gap-0.5 border-l border-neutral-200 px-1 dark:border-neutral-700">
    <button type="button" aria-label="Subir filas de Gantt" disabled={model.top <= 0} onClick={() => model.step(-1)} className="rounded-md px-1.5 py-1 text-xs text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 disabled:opacity-35 dark:text-neutral-300 dark:hover:bg-neutral-800"><span aria-hidden="true">▴</span></button>
    <button type="button" aria-label="Bajar filas de Gantt" disabled={model.top >= model.maximum} onClick={() => model.step(1)} className="rounded-md px-1.5 py-1 text-xs text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 disabled:opacity-35 dark:text-neutral-300 dark:hover:bg-neutral-800"><span aria-hidden="true">▾</span></button>
  </nav>;
}
