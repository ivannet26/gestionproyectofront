import { useRef } from "react";
import ChevronIcon from "../../../../../shared/icons/nav/ChevronIcon";
import { calendarDate, calendarDateKey } from "../../../utils/calendarDate";
import {
  monthLabel,
  shortDateLabel,
  weekdayLabels,
} from "./datePicker.utils";
import { useDatePicker } from "./useDatePicker";

export type DatePickerProps = {
  title: string;
  value: string;
  onChange: (value: string) => void;
  minDate?: string;
  maxDate?: string;
  allowClear?: boolean;
  closeOnSelect?: boolean;
  warnBefore?: string | null;
  onClose?: () => void;
};

export default function DatePicker({
  title,
  value,
  onChange,
  minDate,
  maxDate,
  allowClear = true,
  closeOnSelect = true,
  warnBefore,
  onClose,
}: DatePickerProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const picker = useDatePicker({
    value,
    minDate,
    maxDate,
    closeOnSelect,
    onChange,
    onClose,
  });

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200">
      <div className="flex items-stretch">
        <div className="w-48 shrink-0 border-r border-neutral-200 dark:border-neutral-800">
          <p className="border-b border-neutral-200 px-4 py-3 text-xs font-medium text-neutral-800 dark:border-neutral-800 dark:text-neutral-200">
            {title}
          </p>
          <div className="grid gap-1 p-2">
            {picker.shortcuts.map((item) => {
              const disabled = !picker.inRange(item.value);
              const selected = value === item.value;
              return (
                <button
                  key={item.label}
                  type="button"
                  disabled={disabled}
                  onClick={() => picker.pick(item.value)}
                  style={
                    selected
                      ? {
                          backgroundColor: "var(--accent-btn)",
                          color: "var(--accent-btn-text)",
                        }
                      : undefined
                  }
                  className={`flex h-7 items-center justify-between gap-2 rounded-md px-2 text-left text-xs ${
                    selected
                      ? "font-medium"
                      : "text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                  } disabled:cursor-default disabled:opacity-40`}
                >
                  <span className="truncate">{item.label}</span>
                  <span className="shrink-0 text-xs text-neutral-400 dark:text-neutral-500">
                    {shortDateLabel.format(calendarDate(item.value))}
                  </span>
                </button>
              );
            })}
            {allowClear && value ? (
              <button
                type="button"
                onClick={picker.clear}
                className="flex h-7 items-center rounded-md px-2 text-left text-xs text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                Quitar fecha
              </button>
            ) : null}
          </div>
        </div>

        <div className="w-68 shrink-0 px-3 pb-2.5 pt-2">
          <div className="mb-1 flex items-center justify-between">
            <button
              type="button"
              disabled={picker.prevDisabled}
              onClick={() => picker.moveMonth(-1)}
              className="inline-flex size-7 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              <ChevronIcon className="size-4 rotate-90" />
            </button>
            <p className="text-xs font-medium capitalize text-neutral-800 dark:text-neutral-100">
              {monthLabel.format(picker.month)}
            </p>
            <button
              type="button"
              disabled={picker.nextDisabled}
              onClick={() => picker.moveMonth(1)}
              className="inline-flex size-7 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              <ChevronIcon className="size-4 -rotate-90" />
            </button>
          </div>

          <div
            ref={gridRef}
            onKeyDown={(event) => picker.onGridKeyDown(event, gridRef)}
          >
            <div className="grid grid-cols-7 gap-1">
              {weekdayLabels.map((day) => (
                <span
                  key={day}
                  className="grid h-6 place-items-center text-xs font-medium text-neutral-400 dark:text-neutral-500"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="mt-0.5 grid grid-cols-7 gap-1">
              {picker.days.map((date) => {
                const key = calendarDateKey(date);
                const disabled = !picker.inRange(key);
                const outside = date.getMonth() !== picker.month.getMonth();
                const selected = value === key;
                const isToday = key === picker.today;
                const isFocus = key === picker.focusDate;
                const warning = Boolean(
                  !disabled && warnBefore && key < warnBefore,
                );
                const tone = selected
                  ? warning
                    ? "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
                    : "border-transparent"
                  : outside
                    ? "border-transparent text-neutral-400 hover:bg-neutral-100 dark:text-neutral-600 dark:hover:bg-neutral-800"
                    : "border-transparent text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800";

                return (
                  <button
                    key={key}
                    type="button"
                    data-date={key}
                    disabled={disabled}
                    tabIndex={isFocus && !disabled ? 0 : -1}
                    onFocus={() => picker.setFocusDate(key)}
                    onClick={() => picker.pick(key)}
                    style={
                      selected && !warning
                        ? {
                            backgroundColor: "var(--accent-btn)",
                            color: "var(--accent-btn-text)",
                          }
                        : undefined
                    }
                    className={`flex size-7.5 mx-auto items-center justify-center rounded-full border text-xs tabular-nums ${tone} ${
                      isToday && !selected
                        ? "border-neutral-300 dark:border-neutral-700 font-medium text-neutral-900 dark:text-neutral-100"
                        : ""
                    } disabled:cursor-default disabled:text-neutral-300 disabled:hover:bg-transparent dark:disabled:text-neutral-700`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
