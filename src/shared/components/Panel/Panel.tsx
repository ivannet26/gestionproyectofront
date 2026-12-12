import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import XIcon from "../../icons/actions/XIcon";

interface PanelProps {
  onClose: () => void;
  children: ReactNode;
}

export default function Panel({ onClose, children }: PanelProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-transparent"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        className="flex h-dvh items-start justify-end"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="group mt-3 mr-3 flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-neutral-100 dark:bg-neutral-200 dark:text-neutral-800"
        >
          <XIcon className="size-4 group-hover:rotate-90 transition-all" />
        </button>
        <aside className="flex h-dvh w-115 max-w-full flex-col border-l border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {children}
          </div>
        </aside>
      </div>
    </dialog>
  );
}
