import type { GanttGestureMode } from "./ganttPointerGesture";
import type { Task } from "../../types";
import type { ganttBarGeometry } from "./ganttSceneGeometry";
import type { GanttDateAnchor } from "./types";

export default function GanttBarControls({
  task,
  bar,
  onDates,
  disabled,
  editMode,
}: {
  editMode?: GanttGestureMode;
  task: Task;
  disabled: boolean;
  bar: NonNullable<ReturnType<typeof ganttBarGeometry>>;
  onDates: (task: Task, anchor: GanttDateAnchor) => void;
}) {
  const compact = bar.small;
  const controls = [
    { mode: "start", x: bar.resizeStart, label: "Cambiar inicio" },
    { mode: "end", x: bar.resizeEnd, label: "Cambiar límite" },
  ] as const;
  return <>
    {controls.map(({ mode, x, label }) => x === null ? null : (
      <button
        key={mode}
        type="button"
        className="gm-gantt-bar-control pointer-events-none absolute z-1 grid h-6 w-3 -translate-1/2 data-[compact]:w-2.5 touch-none enabled:cursor-ew-resize! place-items-center rounded-sm p-0 text-neutral-700 opacity-0 motion-safe:transition-opacity! motion-safe:duration-100! enabled:group-data-[connection-visible]/gantt-row:pointer-events-auto group-data-[connection-visible]/gantt-row:opacity-100 enabled:hover:bg-neutral-100/65 disabled:cursor-default focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline-2 dark:text-neutral-200 dark:hover:bg-neutral-800/65"
        data-gantt-edit-task={task.id}
        data-compact={compact || undefined}
        data-gantt-calendar-mode={mode}
        aria-label={`${label} de ${task.name}`}
        aria-haspopup="dialog"
        disabled={disabled}
        style={{ left: compact ? (mode === "start" ? bar.controlLeft! + 6 : bar.controlRight! - 6) : x, top: bar.y }}
        onClick={(event) => onDates(task, { node: event.currentTarget, field: mode })}
      >
        <span aria-hidden="true" data-moving={mode === editMode || undefined} className="h-3 w-0.5 rounded-full bg-current opacity-65 data-[moving]:h-4 data-[moving]:w-[3px] data-[moving]:opacity-100" />
      </button>
    ))}
  </>;
}
