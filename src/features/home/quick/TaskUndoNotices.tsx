import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import XIcon from "../../../shared/icons/actions/XIcon";
import type { useQuickTasks } from "./useQuickTasks";

// Native dialogs make their siblings inert. Keep Undo in the active modal layer.
function observeDialogs(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["open"],
  });
  return () => observer.disconnect();
}
function noticeHost() {
  const dialogs = document.querySelectorAll<HTMLDialogElement>("dialog[open]");
  return dialogs.item(dialogs.length - 1) ?? document.body;
}
export default function TaskUndoNotices({
  notices,
  undo,
  dismiss,
}: Pick<ReturnType<typeof useQuickTasks>, "notices" | "undo" | "dismiss">) {
  const host = useSyncExternalStore(observeDialogs, noticeHost);
  return createPortal(
    <div className="fixed bottom-3 left-3 z-50 grid gap-1" aria-live="polite">
      {notices.map((n) => (
        <div
          key={n.key}
          className="relative flex items-center gap-3 rounded-md border border-neutral-300 bg-white py-2 pl-3 pr-8 text-xs dark:border-neutral-600 dark:bg-neutral-900"
        >
          {n.label}
          <button
            className="cursor-pointer underline"
            onClick={() => void undo(n)}
          >
            Deshacer
          </button>
          <button
            className="absolute right-1 top-1 cursor-pointer"
            aria-label="Cerrar aviso"
            onClick={() => dismiss(n.key)}
          >
            <XIcon className="size-3" />
          </button>
        </div>
      ))}
    </div>,
    host,
  );
}
