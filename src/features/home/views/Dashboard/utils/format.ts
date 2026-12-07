import type { DashboardFilters } from "../../../../../core/interfaces/dashboard.interface";

export const count = new Intl.NumberFormat("es-PE");
const percentage = new Intl.NumberFormat("es-PE", { style: "percent", maximumFractionDigits: 1 });
const shortDate = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", timeZone: "UTC" });
const calendarDay = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "America/Lima",
});

export function percent(value: number | null) {
  return value === null ? "Sin datos" : percentage.format(value / 100);
}

export function dateLabel(date: string) {
  return shortDate.format(new Date(date + "T00:00:00Z"));
}

export function deadlineLabel(date: string, time: string | null, precision: string | null) {
  if (precision !== "hour" || !time) return dateLabel(date);
  const end = new Date(date + "T00:00:00Z");
  if (time.startsWith("00:00")) end.setUTCDate(end.getUTCDate() + 1);
  return `${shortDate.format(end)}, ${time.slice(0, 5)}`;
}

export function readFilters(params: URLSearchParams, now = new Date()) {
  const selected = Number(params.get("dias"));
  const days = [7, 30, 90, 365].includes(selected) ? selected : 30;
  const end = calendarDay.format(now);
  const start = new Date(end + "T00:00:00Z");
  start.setUTCDate(start.getUTCDate() - days + 1);
  const filters: DashboardFilters = { start: start.toISOString().slice(0, 10), end };
  for (const key of ["area_id", "project_id", "responsible_id"] as const) {
    const id = Number(params.get(key));
    if (Number.isSafeInteger(id) && id > 0) filters[key] = id;
  }
  return { days, filters };
}

export const stateNames: Record<string, string> = {
  BORRADOR: "Borrador",
  PLANIFICADO: "Planificado",
  EN_CURSO: "En curso",
  PAUSADO: "Pausado",
  FINALIZADO: "Finalizado",
};
