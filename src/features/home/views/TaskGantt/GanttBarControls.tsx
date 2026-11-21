import type { Task } from "../../types";
import type { ganttBarGeometry } from "./ganttSceneGeometry";
import type { GanttDateAnchor } from "./types";

export default function GanttBarControls({
  task,
  bar,
  onDates,
  disabled,
}: {
  task: Task;
  disabled: boolean;
  bar: NonNullable<ReturnType<typeof ganttBarGeometry>>;
  onDates: (task: Task, anchor: GanttDateAnchor) => void;
}) {
  const controls = [
    { mode: "start", x: bar.resizeStart, label: "Cambiar inicio", offset: -8 },
    { mode: "end", x: bar.resizeEnd, label: "Cambiar límite", offset: 8 },
  ] as const;
  return controls.map(({ mode, x, label, offset }) =>
    x === null ? null : (
      <button
        key={mode}
        type="button"
        className="gm-gantt-bar-control pointer-events-none absolute grid h-4 w-3 -translate-1/2 touch-none cursor-col-resize place-items-center rounded-sm p-0 text-neutral-700 opacity-0 group-data-[connection-visible]/gantt-row:pointer-events-auto group-data-[connection-visible]/gantt-row:opacity-100 enabled:hover:bg-neutral-100/65 disabled:cursor-default focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline-2 dark:text-neutral-200 dark:hover:bg-neutral-800/65"
        data-gantt-edit-task={task.id}
        data-gantt-calendar-mode={mode}
        aria-label={`${label} de ${task.name}`}
        aria-haspopup="dialog"
        disabled={disabled}
        style={{ left: x, top: bar.y + (bar.small ? offset : 0) }}
        onClick={(event) => onDates(task, { node: event.currentTarget, field: mode })}
      >
        <span aria-hidden="true" className="h-2.5 w-0.5 rounded-sm bg-current" />
      </button>
    ),
  );
}
