import {
  addCalendarDays,
  calendarDate,
  calendarDateKey,
} from "../../utils/calendarDate";
import { projectToday } from "../../utils/taskGrouping";

export type DateShortcut = { label: string; value: string };

export function dateInRange(value: string, minDate?: string, maxDate?: string) {
  if (minDate && value < minDate) return false;
  if (maxDate && value > maxDate) return false;
  return true;
}

export function monthStart(value: string) {
  const date = calendarDate(value);
  return new Date(date.getFullYear(), date.getMonth(), 1, 12);
}

export function monthEnd(value: string) {
  const date = calendarDate(value);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 12);
}

export function startOfGrid(date: Date) {
  const day = (date.getDay() + 6) % 7;
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - day,
    12,
  );
}

function weekendDate(today: string) {
  const date = calendarDate(today);
  const day = date.getDay();
  const offset = day === 6 ? 0 : day === 0 ? 6 : 6 - day;
  return addCalendarDays(today, offset);
}

function nextWeekDate(today: string) {
  const date = calendarDate(today);
  const day = (date.getDay() + 6) % 7;
  return addCalendarDays(today, 7 - day);
}

export function buildShortcuts(today = projectToday()): DateShortcut[] {
  return [
    { label: "Hoy", value: today },
    { label: "Mañana", value: addCalendarDays(today, 1) },
    { label: "Este fin de semana", value: weekendDate(today) },
    { label: "Próxima semana", value: nextWeekDate(today) },
    { label: "En 2 semanas", value: addCalendarDays(today, 14) },
    { label: "Fin de mes", value: calendarDateKey(monthEnd(today)) },
  ];
}

export const monthLabel = new Intl.DateTimeFormat("es-PE", {
  month: "long",
  year: "numeric",
});

export const fullDateLabel = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "full",
});

export const shortDateLabel = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
});

export const weekdayLabels = ["lu", "ma", "mi", "ju", "vi", "sá", "do"];
