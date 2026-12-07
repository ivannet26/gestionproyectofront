import type { Task } from "../../types";

export function hasGanttInterval(
  task: Pick<Task, "start_date" | "due_date"> & Partial<Pick<Task, "schedule">>,
) {
  if (task.schedule?.precision === "hour") {
    const start = Date.parse(task.schedule.start),
      end = task.schedule.end ? Date.parse(task.schedule.end) : NaN;
    return (
      Number.isFinite(start) && Number.isFinite(end) && end - start >= 3600000
    );
  }
  return Boolean(
    task.start_date && task.due_date && task.start_date <= task.due_date,
  );
}

export function missingGanttDates(task: Pick<Task, "start_date" | "due_date">) {
  if (!task.start_date && !task.due_date) return "Definir fechas";
  return !task.start_date
    ? "Falta fecha de inicio"
    : !task.due_date
      ? "Falta fecha límite"
      : "Definir fechas";
}

const labelGap = 8;
const portOffset = 12;
const compactControlWidth = 32;

export function ganttBarGeometry(
  task: Task,
  row: { $x?: number; $w?: number; $y?: number },
  view: {
    scrollLeft: number;
    scrollTop: number;
    width: number;
    height: number;
    cellHeight: number;
  },
  allowConnections = true,
  allowEditing = false,
) {
  const y = (row.$y ?? -view.cellHeight) + view.cellHeight / 2 - view.scrollTop;
  if (y < 0 || y >= view.height) return null;
  const real = hasGanttInterval(task);
  const positioned =
    real && Number.isFinite(row.$x) && Number.isFinite(row.$w) && row.$w! > 0;
  const left = positioned ? row.$x! - view.scrollLeft : null;
  const right = positioned ? left! + row.$w! : null;
  const eligible = positioned && allowConnections && task.permissions.dependencies;
  const small = positioned && row.$w! < 28;
  const startVisible = positioned && left! >= 0 && left! < view.width;
  const endVisible = positioned && right! > 0 && right! <= view.width;
  const resizeStart = startVisible ? left! + (small ? 0 : 7) : null;
  const resizeEnd = endVisible ? right! - (small ? 0 : 7) : null;
  // Only the controls expand. Bars and persisted dependency endpoints use left/right.
  const compactWidth = Math.min(compactControlWidth, view.width);
  const controlLeft = small && (eligible || allowEditing)
    ? Math.max(0, Math.min(view.width - compactWidth, (left! + right! - compactWidth) / 2))
    : left;
  const controlRight = small && (eligible || allowEditing) ? controlLeft! + compactWidth : right;
  // When a visible endpoint touches the viewport edge, its port fits above or below
  // the handle. The dated endpoint and the dependency anchor are unchanged.
  function portAt(x: number | null, visible: boolean) {
    if (!eligible || !visible || x === null || view.width < portOffset * 2) return null;
    const center = Math.max(portOffset, Math.min(view.width - portOffset, x));
    return { x: center, y: center === x ? y : y >= 24 ? y - 17 : y + 17 };
  }
  const startPort = portAt(controlLeft === null ? null : controlLeft - portOffset, startVisible);
  const endPort = portAt(controlRight === null ? null : controlRight + portOffset, endVisible);
  const before = right !== null && view.width - right < 96 && left! > Math.max(0, view.width - right);
  const labelSide = before ? ("before" as const) : ("after" as const);
  const edge = before ? left : right;
  const controlEdge = before ? controlLeft : controlRight;
  const port = before ? startPort : endPort;
  const direction = before ? -1 : 1;
  const labelEdge = edge === null ? null : edge + direction * labelGap;
  const surfaceShift = edge === null || controlEdge === null ? 0 : Math.max(0, direction * (controlEdge - edge));
  const portShift = port && port.y === y && labelEdge !== null
    ? Math.max(surfaceShift, direction * (port.x - labelEdge) + portOffset)
    : surfaceShift;
  // Plan the route once with room for the exposed controls, independently of hover.
  const openEdge = labelEdge === null ? null : labelEdge + direction * portShift;
  const labelRight = before && openEdge !== null ? openEdge : view.width;
  const labelLeft = before ? 0 : openEdge;
  return {
    y,
    real,
    left,
    right,
    small,
    controlLeft,
    controlRight,
    displayLeft: left,
    displayRight: right,
    outside: positioned
      ? right! <= 0
        ? ("before" as const)
        : left! >= view.width
          ? ("after" as const)
          : null
      : null,
    connectable: Boolean(eligible),
    resizeStart,
    resizeEnd,
    startConnector: startPort?.x ?? null,
    endConnector: endPort?.x ?? null,
    startConnectorY: startPort?.y ?? y,
    endConnectorY: endPort?.y ?? y,
    labelEdge,
    surfaceShift,
    portShift,
    labelLeft,
    labelSide,
    labelRight,
  };
}
