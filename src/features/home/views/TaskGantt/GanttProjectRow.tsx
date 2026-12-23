import { useMemo } from "react";
import type { Project, Task } from "../../types";
import type { useTaskGantt } from "./useTaskGantt";
import { ganttProjectSummary } from "./ganttProjectSummary";
import { GanttIconButton } from "./GanttControl";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import ChevronIcon from "../../../../shared/icons/nav/ChevronIcon";

export default function GanttProjectRow({
  project,
  tasks,
  width,
  controls,
  hintRef,
}: {
  project: Project;
  tasks: Task[];
  width: number;
  controls: ReturnType<typeof useTaskGantt>;
  hintRef: (node: HTMLSpanElement | null) => void;
}) {
  const summary = useMemo(
    () => ganttProjectSummary(project, tasks),
    [project, tasks],
  );
  const label =
    summary.percent === null
      ? "Sin tareas"
      : `${summary.percent.toLocaleString("es-PE", { maximumFractionDigits: 2 })}%`;
  return (
    <div
      className="gm-gantt-project-row grid shrink-0 items-center border-b border-neutral-200 bg-neutral-50 text-xs dark:border-neutral-700 dark:bg-neutral-800/50 dark:text-neutral-200"
      style={{ gridTemplateColumns: `min(${width + 4}px, 42%) minmax(0, 1fr)` }}
      aria-label="Resumen del proyecto"
    >
      <span
        className="relative truncate px-3 py-1.5 font-medium group-focus-visible/gantt-canvas:-outline-offset-2 group-focus-visible/gantt-canvas:outline-2 group-focus-visible/gantt-canvas:outline-sky-700 dark:group-focus-visible/gantt-canvas:outline-sky-300"
        title={project.name}
      >
        {project.name}
        <span
          ref={hintRef}
          role="status"
          className="absolute inset-0 flex items-center truncate bg-neutral-50 px-3 text-sky-800 empty:hidden dark:bg-neutral-900 dark:text-sky-300"
        />
      </span>
      <div className="flex min-w-0 items-center max-sm:flex-wrap">
        <nav
          aria-label="Navegación temporal de Gantt"
          data-zoom-level={controls.viewport.zoomLevel}
          className="flex min-w-0 flex-1 items-center gap-1 py-0.5 pr-1 sm:gap-2"
          title={summary.tooltip}
        >
          <span className="sr-only" aria-live="polite">
            Zoom {controls.viewport.zoomLevel} de 9
          </span>
          <GanttIconButton label="Anterior" onClick={() => controls.page(-1)}>
            <ChevronIcon className="size-4 rotate-90" />
          </GanttIconButton>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {summary.percent !== null && (
              <progress
                className="h-1 min-w-0 flex-1 appearance-none overflow-hidden rounded-full border-0 bg-neutral-200 [&::-webkit-progress-bar]:bg-neutral-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-sky-600 [&::-moz-progress-bar]:bg-sky-600 dark:bg-neutral-700 dark:[&::-webkit-progress-bar]:bg-neutral-700 dark:[&::-webkit-progress-value]:bg-sky-400 dark:[&::-moz-progress-bar]:bg-sky-400"
                max={100}
                value={summary.percent}
                aria-label={`Avance de ${project.name}`}
              />
            )}
            <span className="shrink-0 px-1 font-medium tabular-nums">
              {label}
            </span>
          </div>
          <GanttIconButton label="Siguiente" onClick={() => controls.page(1)}>
            <ChevronIcon className="size-4 -rotate-90" />
          </GanttIconButton>
          <div className="flex shrink-0 items-center rounded-lg bg-neutral-100 dark:bg-neutral-800">
            <GanttIconButton
              label="Acercar cronograma"
              disabled={controls.viewport.zoomLevel === 9}
              onClick={() => controls.zoom(1)}
            >
              <PlusIcon className="size-4" />
            </GanttIconButton>
            <GanttIconButton
              label="Alejar cronograma"
              disabled={controls.viewport.zoomLevel === 1}
              onClick={() => controls.zoom(-1)}
            >
              <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M5 12h14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </GanttIconButton>
          </div>
        </nav>
      </div>
    </div>
  );
}
