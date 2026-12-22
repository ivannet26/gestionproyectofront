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
  PENDIENTE: "Sin iniciar",
  EN_CURSO: "En curso",
  COMPLETADO: "Concluido",
  INCONCLUSO: "Inconcluso",
  ARCHIVADO: "Archivado",
};
