import { createElement } from "react";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import { STATUS_COLORS } from "../../../../utils/statusColors";
import { usePopup } from "../../shared/task-popups/usePopup";

interface Props {
  color: string;
  icon: string;
  onChange: (color: string) => void;
}

export default function StatusColorPicker({ color, icon, onChange }: Props) {
  const { open, setOpen, trigger, panel } = usePopup();

  return (
    <div className="inline-flex items-center">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{ color }}
        className="group inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md"
      >
        {createElement(getIcon(icon), { className: "size-4 group-hover:brightness-150", fill: true })}
      </button>
      {open && (
        <div
          ref={panel}
          className="popup shadow-main fixed z-50 flex w-44 flex-col gap-2 p-3"
        >
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Color
          </span>
          <div className="grid grid-cols-6 place-items-center gap-x-0 gap-y-2">
            {STATUS_COLORS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-label={option.name}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                style={{
                  backgroundColor: option.value,
                  color: option.value,
                }}
                className="size-4 cursor-pointer rounded-full ring-1 ring-offset-2 ring-offset-white 
                dark:ring-offset-neutral-900 ring-transparent hover:ring-current"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

