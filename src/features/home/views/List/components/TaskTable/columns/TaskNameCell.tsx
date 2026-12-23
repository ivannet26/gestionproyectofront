import { createElement, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { createPortal } from "react-dom";
import type { TaskRowModel } from "../types";
import { getIcon } from "../../../../../../../shared/icons/icon-catalog";
import { themeColor } from "../../../../../utils/themePresentation";
import TextIcon from "../../../../../../../shared/icons/TextIcon";
import VectorIcon from "../../../../../../../shared/icons/VectorIcon";
import ChevronIcon from "../../../../../../../shared/icons/nav/ChevronIcon";

import { tagColor } from "../../../../../../../utils/tagColor";

export default function TaskNameCell({
  row,
  onToggle,
  onOpen,
}: {
  row: TaskRowModel;
  projectName: string;
  onToggle: () => void;
  onOpen: () => void;
}) {
  const [isDescriptionOpen, setDescriptionOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const {
    task,
    depth,
    open: isExpanded,
    searching: isSearching,
    childCount,
    descendantCount,
  } = row;
  const taskDescription = task.description?.trim() ?? "";

  useLayoutEffect(() => {
    if (!isDescriptionOpen || !trigger.current || !panel.current) return;
    const rect = trigger.current.getBoundingClientRect();
    const popup = panel.current;
    popup.style.left = `${Math.min(rect.right + 8, window.innerWidth - popup.offsetWidth - 8)}px`;
    popup.style.top = `${Math.max(8, Math.min(rect.top - 120, window.innerHeight - popup.offsetHeight - 8))}px`;
  }, [isDescriptionOpen]);

  function closeOnMouseLeave(event: MouseEvent) {
    const nextTarget = event.relatedTarget as Node | null;
    if (
      nextTarget &&
      (trigger.current?.contains(nextTarget) ||
        panel.current?.contains(nextTarget))
    )
      return;
    setDescriptionOpen(false);
  }

  return (
    <td className="h-9 pr-3">
      <div
        className="flex h-full min-w-0 items-center gap-1.5"
        style={{ paddingInlineStart: `${Math.min(depth, 8) * 20}px` }}
      >
        {childCount > 0 ? (
          <button
            type="button"
            className="inline-flex size-5 shrink-0 items-center justify-center text-neutral-500 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300"
            disabled={isSearching}
            onClick={onToggle}
          >
            <ChevronIcon
              fill
              className={isExpanded ? "size-4" : "size-4 -rotate-90"}
            />
          </button>
        ) : (
          <span className="size-5 shrink-0" />
        )}

        <span
          style={{ color: themeColor(task.state_tema?.color) }}
          className="shrink-0"
        >
          {createElement(getIcon(task.state_tema?.icono), {
            className: "size-4",
            fill: true,
          })}
        </span>

        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            className="min-w-0 truncate text-left font-medium text-sm text-neutral-700 dark:text-neutral-100 group-hover:text-(--accent-btn)"
            onClick={onOpen}
          >
            {task.name}
          </button>
          {taskDescription && (
            <>
              <button
                ref={trigger}
                type="button"
                className="inline-flex size-5 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                onClick={() => setDescriptionOpen((prev) => !prev)}
                onMouseLeave={closeOnMouseLeave}
              >
                <TextIcon className="size-2.5" />
              </button>
              {isDescriptionOpen &&
                createPortal(
                  <div
                    ref={panel}
                    onMouseLeave={closeOnMouseLeave}
                    className="fixed z-50 h-80 max-h-96 w-120 overflow-y-auto whitespace-pre-wrap wrap-break-word rounded-lg border border-neutral-200 bg-white p-4 text-sm text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
                  >
                    {taskDescription}
                  </div>,
                  document.body,
                )}
            </>
          )}
          {childCount > 0 && (
            <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap text-xs text-neutral-500 dark:text-neutral-400">
              <VectorIcon className="size-3.5" />
              {descendantCount}
            </span>
          )}
          {task.labels.slice(0, 2).map((label) => (
            <span
              key={label.id}
              className={`max-w-20 shrink-0 truncate rounded-full px-1.5 py-0.5 text-xs lowercase ${tagColor(label.name)}`}
            >
              {label.name}
            </span>
          ))}{" "}
          {task.labels.length > 2 && (
            <span className="inline-flex shrink-0 items-center rounded-full bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
              +{task.labels.length - 2}
            </span>
          )}
        </div>
      </div>
    </td>
  );
}
