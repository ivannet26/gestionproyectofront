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

const restingLabelGap = 8;
const connectorLabelGap = 26;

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
  showConnectors = false,
) {
  const y = (row.$y ?? -view.cellHeight) + view.cellHeight / 2 - view.scrollTop;
  if (y < 0 || y >= view.height) return null;
  const real = hasGanttInterval(task);
  const positioned =
    real && Number.isFinite(row.$x) && Number.isFinite(row.$w) && row.$w! > 0;
  const left = positioned ? row.$x! - view.scrollLeft : null;
  const right = positioned ? left! + row.$w! : null;
  const eligible = positioned && task.permissions.dependencies;
  const small = positioned && row.$w! < 28;
  const inside = (center: number) => center >= 11 && center <= view.width - 11;
  const startVisible = positioned && left! >= 0 && left! < view.width;
  const endVisible = positioned && right! > 0 && right! <= view.width;
  const resizeStart = startVisible ? left! + (small ? 0 : 7) : null;
  const resizeEnd = endVisible ? right! - (small ? 0 : 7) : null;
  const startPort = left === null ? null : left - 12;
  const endPort = right === null ? null : right + 12;
  const startConnector = eligible && startVisible && startPort !== null && inside(startPort) ? startPort : null;
  const endConnector = eligible && endVisible && endPort !== null && inside(endPort) ? endPort : null;
  const labelSide = right !== null && right + 96 > view.width && left! > 112
    ? ("before" as const)
    : ("after" as const);
  const port = labelSide === "before" ? startConnector : endConnector;
  const labelGap = showConnectors && port !== null ? connectorLabelGap : restingLabelGap;
  const labelRight = labelSide === "before" ? left! - labelGap : view.width;
  const labelLeft = right === null ? null : labelSide === "before"
    ? Math.max(0, labelRight - 320)
    : right + labelGap;
  return {
    y,
    real,
    left,
    right,
    small,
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
    startConnector,
    endConnector,
    showConnectors,
    restingLabelGap,
    labelLeft,
    labelSide,
    labelRight,
  };
}
