import { useEffect, useLayoutEffect, useRef, useState } from "react";
import IdIcon from "../../../../shared/icons/IdIcon";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import type { Task, TaskPatchPayload } from "../../types";

interface TaskTitleProps {
  task: Task;
  subtasksCount?: number;
  onPatch: (patch: TaskPatchPayload) => Promise<unknown>;
}

export default function TaskTitle({
  task,
  subtasksCount = 0,
  onPatch,
}: TaskTitleProps) {
  const [draft, setDraft] = useState({ original: task.name, value: task.name });
  const value = draft.original === task.name ? draft.value : task.name;
  const setValue = (nextValue: string) =>
    setDraft({ original: task.name, value: nextValue });

  const [copied, setCopied] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef(false);

  useLayoutEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [value, task.permissions.edit]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  async function handleBlur() {
    if (pending.current) return;
    const trimmed = value.trim();

    if (trimmed && trimmed !== task.name) {
      pending.current = true;
      try {
        await onPatch({ name: trimmed });
      } catch {
        setValue(task.name);
      } finally {
        pending.current = false;
      }
      return;
    }

    setValue(task.name);
  }

  async function handleCopyId() {
    try {
      await navigator.clipboard?.writeText(String(task.id));
      setCopied(true);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => void handleCopyId()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-100 px-1.5 py-1 font-medium  text-neutral-600 hover:bg-neutral-200/70 hover:text-neutral-900 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <IdIcon className="size-3.5 shrink-0" />
          <span>{copied ? "Copiado" : task.id}</span>
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-1.5 py-1 font-medium  text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
          <ListIcon className="size-3.5 shrink-0" />
          <span>
            {subtasksCount} {subtasksCount === 1 ? "subtarea" : "subtareas"}
          </span>
        </span>
      </div>

      {task.permissions.edit ? (
        <textarea
          ref={textareaRef}
          value={value}
          maxLength={180}
          rows={1}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => void handleBlur()}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
          className="block w-full resize-none overflow-hidden rounded-lg bg-transparent px-2 py-1.5 text-xl font-medium leading-snug tracking-tight text-neutral-900 hover:bg-neutral-100 focus:bg-neutral-100/70 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-neutral-300 dark:text-neutral-100 dark:hover:bg-neutral-900 dark:focus:bg-neutral-900/70 dark:focus:ring-neutral-800"
        />
      ) : (
        <p className="break-words px-2 py-1.5 text-xl font-medium leading-snug tracking-tight text-neutral-900 dark:text-neutral-100">
          {task.name}
        </p>
      )}
    </div>
  );
}
