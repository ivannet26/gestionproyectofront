import type { useGanttVerticalScroll } from "./useGanttVerticalScroll";

export default function GanttVerticalNavigation({
  model,
  header,
}: {
  model: ReturnType<typeof useGanttVerticalScroll>;
  header: number;
}) {
  if (!model.hasTaskOverflow) return null;
  const button =
    "pointer-events-auto w-full rounded-lg py-1 text-xs text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 dark:text-neutral-300 dark:hover:bg-neutral-800";
  return (
    <nav
      aria-label="Desplazamiento vertical del Gantt"
      className="pointer-events-none absolute bottom-0 left-full z-10 flex w-4 flex-col"
      style={{ top: header }}
    >
      {model.top > 0 && (
        <button
          type="button"
          aria-label="Subir filas de Gantt"
          onClick={() => model.step(-1)}
          className={button}
        >
          <span aria-hidden="true">▴</span>
        </button>
      )}
      {model.top < model.maximum && (
        <button
          type="button"
          aria-label="Bajar filas de Gantt"
          onClick={() => model.step(1)}
          className={button + " mt-auto"}
        >
          <span aria-hidden="true">▾</span>
        </button>
      )}
    </nav>
  );
}
