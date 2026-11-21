import type { CSSProperties } from "react";
import type { ConnectionRow } from "./useGanttConnection";

export default function TaskGanttBar({
  row,
  editable,
  active,
  onOpen,
}: {
  row: ConnectionRow;
  editable: boolean;
  active: boolean;
  onOpen: (id: number) => void;
}) {
  const { task, geometry: bar } = row;
  if (bar.left === null || bar.right === null || bar.outside) return null;
  const width = bar.right - bar.left;

  return (
    <button
      type="button"
      aria-label={"Abrir barra de " + task.name}
      aria-busy={row.pending || undefined}
      data-gantt-calendar-task={task.id}
      data-gantt-hairline={width < 2 || undefined}
      data-calendar-editable={editable || undefined}
      data-calendar-active={active || undefined}
      data-calendar-pending={row.pending || undefined}
      data-gantt-parent={row.hasChildren || undefined}
      style={{
        "--gm-state-color": row.color ?? "#737373",
        left: bar.left,
        top: bar.y,
        width,
      } as CSSProperties}
      className="gm-gantt-bar pointer-events-auto absolute h-6 -translate-y-1/2 select-none overflow-hidden rounded-md p-0 focus-visible:outline-2 focus-visible:outline-offset-1"
      onClick={() => onOpen(task.id)}
    />
  );
}
