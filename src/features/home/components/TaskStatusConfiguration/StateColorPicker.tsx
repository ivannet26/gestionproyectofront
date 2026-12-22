import { createElement } from "react";
import type { KeyboardEvent } from "react";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import { usePopup } from "../../shared/task-popups/usePopup";
import { colorPalette } from "./useTaskStatusConfiguration";

export default function StateColorPicker({
  color,
  icon,
  onChange,
}: {
  color: string;
  icon: string;
  onChange: (color: string) => void;
}) {
  const { open, setOpen, trigger, panel } = usePopup();

  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (!open || event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
  }

  function choose(value: string) {
    onChange(value);
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Color del estado"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Color del estado"
        onClick={() => setOpen(!open)}
        onKeyDown={closeOnEscape}
        style={{ color }}
        className="inline-flex shrink-0 items-center justify-center rounded p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800"
      >
        {createElement(getIcon(icon), { className: "size-4", fill: true })}
      </button>
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="Seleccionar color del estado"
          onKeyDown={closeOnEscape}
          className="popup fixed grid w-40 grid-cols-4 justify-items-center gap-1.5"
        >
          {colorPalette.map((option) => {
            const selected =
              option.value.toLocaleLowerCase() === color.toLocaleLowerCase();
            return (
              <button
                key={option.value}
                type="button"
                title={option.name}
                aria-label={option.name}
                aria-pressed={selected}
                onClick={() => choose(option.value)}
                style={{ backgroundColor: option.value }}
                className={
                  selected
                    ? "size-6 rounded-full ring-2 ring-neutral-500 ring-offset-1 ring-offset-white dark:ring-neutral-300 dark:ring-offset-neutral-900"
                    : "size-6 rounded-full"
                }
              />
            );
          })}
        </div>
      )}
    </>
  );
}
