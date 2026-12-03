import { useState } from "react";
import type { Task, TaskSchedule } from "../types";
import { scheduleInput } from "./taskSchedule";

export function useTaskScheduleForm(task?: Task) {
  const [precision, setPrecision] = useState<"day">(
    () => task?.schedule?.precision ?? "day",
  );
  const [start, setStart] = useState(() =>
    task?.schedule?.precision === "day" ? scheduleInput(task.schedule.start) : "",
  );
  const [end, setEnd] = useState(() =>
    task?.schedule?.precision === "day" && task.schedule.end
      ? scheduleInput(task.schedule.end)
      : "",
  );
  function value(first: string, last: string): TaskSchedule | undefined {
    if (precision === "day") {
      return {
        precision: "day",
        start: first,
        end: last || null,
        timezone: "America/Lima",
      };
    }
    return undefined;
  }
  return { precision, setPrecision, start, setStart, end, setEnd, value };
}