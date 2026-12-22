import { useMemo, useState } from "react";
import type { KeyboardEvent, RefObject } from "react";
import {
  addCalendarDays,
  calendarDate,
  calendarDateKey,
} from "../../utils/calendarDate";
import { projectToday } from "../../utils/taskGrouping";
import {
  buildShortcuts,
  dateInRange,
  monthEnd,
  monthStart,
  startOfGrid,
} from "./datePicker.utils";

type UseDatePickerArgs = {
  value: string;
  minDate?: string;
  maxDate?: string;
  closeOnSelect: boolean;
  onChange: (value: string) => void;
  onClose?: () => void;
};

export function useDatePicker({
  value,
  minDate,
  maxDate,
  closeOnSelect,
  onChange,
  onClose,
}: UseDatePickerArgs) {
  const today = projectToday();
  const initial = value || minDate || today;
  const [month, setMonth] = useState(() => monthStart(initial));
  const [focusDate, setFocusDate] = useState(initial);

  const days = useMemo(() => {
    const first = startOfGrid(
      new Date(month.getFullYear(), month.getMonth(), 1, 12),
    );
    return Array.from(
      { length: 42 },
      (_, index) =>
        new Date(
          first.getFullYear(),
          first.getMonth(),
          first.getDate() + index,
          12,
        ),
    );
  }, [month]);

  const shortcuts = useMemo(() => buildShortcuts(today), [today]);
  const inRange = (key: string) => dateInRange(key, minDate, maxDate);

  function pick(key: string) {
    if (!inRange(key)) return;
    onChange(key);
    if (closeOnSelect) onClose?.();
  }

  function clear() {
    onChange("");
    onClose?.();
  }

  function moveMonth(offset: number) {
    const next = new Date(
      month.getFullYear(),
      month.getMonth() + offset,
      1,
      12,
    );
    setMonth(next);
    const key = calendarDateKey(next);
    setFocusDate(minDate && key < minDate ? minDate : key);
  }

  function onGridKeyDown(
    event: KeyboardEvent<HTMLDivElement>,
    gridRef: RefObject<HTMLDivElement | null>,
  ) {
    if (
      !(event.target instanceof HTMLButtonElement) ||
      !event.target.dataset.date
    )
      return;
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    let nextKey = "";
    if (event.key in offsets)
      nextKey = addCalendarDays(event.target.dataset.date, offsets[event.key]);
    else if (event.key === "PageUp" || event.key === "PageDown") {
      const current = calendarDate(event.target.dataset.date);
      const next = new Date(
        current.getFullYear(),
        current.getMonth() + (event.key === "PageUp" ? -1 : 1),
        1,
        12,
      );
      const last = monthEnd(calendarDateKey(next)).getDate();
      next.setDate(Math.min(current.getDate(), last));
      nextKey = calendarDateKey(next);
    } else return;
    event.preventDefault();
    if (!inRange(nextKey)) return;
    const next = calendarDate(nextKey);
    setMonth(new Date(next.getFullYear(), next.getMonth(), 1, 12));
    setFocusDate(nextKey);
    requestAnimationFrame(() =>
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-date="${nextKey}"]`)
        ?.focus(),
    );
  }

  const prevMonth = calendarDateKey(
    new Date(month.getFullYear(), month.getMonth(), 0, 12),
  );
  const nextMonth = calendarDateKey(
    new Date(month.getFullYear(), month.getMonth() + 1, 1, 12),
  );

  return {
    today,
    month,
    days,
    shortcuts,
    focusDate,
    prevDisabled: Boolean(minDate && prevMonth < minDate),
    nextDisabled: Boolean(maxDate && nextMonth > maxDate),
    inRange,
    pick,
    clear,
    moveMonth,
    onGridKeyDown,
    setFocusDate,
  };
}
