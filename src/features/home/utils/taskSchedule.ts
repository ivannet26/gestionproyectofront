import type { Task, TaskSchedule } from "../types";

export const dependencyTypes = {
  FS: "FS · Fin → Inicio",
  SS: "SS · Inicio → Inicio",
  FF: "FF · Fin → Fin",
  SF: "SF · Inicio → Fin",
} as const;

export function scheduleInput(value: string) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(new Date(value))
    .replace(" ", "T");
}

export function daySchedule(start: string, end?: string): TaskSchedule {
  return {
    precision: "day",
    start: scheduleInput(start),
    end: end ? scheduleInput(end) : null,
    timezone: "America/Lima",
  };
}

export function scheduleLabel(task: Pick<Task, "schedule">) {
  if (task.schedule?.precision !== "day") return "Día completo";
  return `${scheduleInput(task.schedule.start).replace("T", " ")} — ${task.schedule.end ? scheduleInput(task.schedule.end).replace("T", " ") : "Sin límite"} · America/Lima`;
}