import type { ReactNode } from "react";
import { usePopup } from "../task-popups/usePopup";

type Props = {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  readOnly?: boolean;
  children: (close: () => void) => ReactNode;
};

export default function TaskPropertyField({
  icon,
  label,
  value,
  readOnly = false,
  children,
}: Props) {
  const { open, setOpen, trigger, panel } = usePopup();
  const close = () => setOpen(false);

  return (
    <div className="flex items-center gap-2">
      <span className="flex w-28 shrink-0 items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
        <span className="shrink-0">{icon}</span>
        {label}
      </span>
      <div className="min-w-0 flex-1">
        {readOnly ? (
          <div className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-xs text-neutral-700 dark:text-neutral-200">
            {value}
          </div>
        ) : (
          <>
            <button
              ref={trigger}
              type="button"
              onClick={() => setOpen((current) => !current)}
              className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-xs text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900"
            >
              {value}
            </button>
            {open && (
              <div ref={panel} className="fixed z-50">
                {children(close)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
