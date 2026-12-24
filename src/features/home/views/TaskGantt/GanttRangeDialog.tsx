import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Button from "../../../../shared/components/Button/Button";
import { useTaskProperty } from "./task-fields/useTaskProperty";

import { useTaskCalendarEdit } from "../../utils/useTaskCalendarEdit";
import { useTaskSync } from "../../utils/useTaskSync";
import { errorText } from "../../../../core/api/httpClient";
import { apiFieldErrors } from "../../utils/formErrors";
import type { FieldErrors } from "../../utils/formErrors";
import type { GanttDateAnchor, TaskGanttProps } from "./types";
import type { Task } from "../../types";
import { taskCreationDay } from "./task-fields/taskDates";
import { ganttControl } from "./GanttControl";
import GanttRangeFields from "./GanttRangeFields";
import CalendarEditFeedback from "./CalendarEditFeedback";

export default function GanttRangeDialog({
  task,
  props,
  onClose,
  anchor,
}: {
  anchor: GanttDateAnchor;
  task: Task;
  props: TaskGanttProps;
  onClose: () => void;
}) {
  const [start, setStart] = useState(task.start_date ?? ""),
    [end, setEnd] = useState(task.due_date ?? "");
  const [field, setField] = useState<GanttDateAnchor["field"] | null>(
    anchor.field,
  );
  const {
    panel,
    trigger: triggerRef,
    panelId,
    setOpen,
    close,
  } = useTaskProperty("gantt-range", false, "side-when-clipped");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [errors, setErrors] = useState<FieldErrors>({});
  const pending = useRef(false),
    alive = useRef(false);
  const editor = useTaskCalendarEdit(task),
    sync = useTaskSync();
  const parent = props.tasks.find((item) => item.id === task.parent_id);
  const minimum =
    [props.project.start_date, parent?.start_date]
      .filter(Boolean)
      .sort()
      .at(-1) || undefined;
  const maximum =
    [props.project.end_date, parent?.due_date].filter(Boolean).sort()[0] ||
    undefined;
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useLayoutEffect(() => {
    triggerRef.current = anchor.node;
    const node = panel.current;
    if (!node) return;
    node.showPopover();
    return () => node.hidePopover();
  }, [anchor, panel, triggerRef]);
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (
        !pending.current &&
        event.target instanceof Node &&
        !panel.current?.contains(event.target) &&
        !anchor.node.contains(event.target)
      )
        onClose();
    }
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [anchor, onClose, panel]);
  function dismiss() {
    const board = anchor.node.closest(".gm-task-gantt");
    close();
    onClose();
    requestAnimationFrame(() => {
      if (anchor.node.isConnected || document.activeElement !== document.body)
        return;
      const bar = board?.querySelector<HTMLElement>(
        `[data-gantt-calendar-task="${task.id}"]`,
      );
      bar?.focus({ preventScroll: true });
    });
  }
  function finishPicking(active: GanttDateAnchor["field"]) {
    const next = active === "start" ? "[name=due_date]" : "[type=submit]";
    if (active === "end") setField(null);
    panel.current
      ?.querySelector<HTMLElement>(next)
      ?.focus({ preventScroll: true });
  }
  async function save() {
    if (pending.current || editor.blocked) return;
    if (!start || (end && end < start)) {
      setError("Indica un inicio y un límite igual o posterior.");
      return;
    }
    pending.current = true;
    setBusy(true);
    setError("");
    setErrors({});
    try {
      await editor.save(
        { start_date: start, due_date: end || null },
        async (payload) => {
          const saved = await sync.patch(task.id, payload);
          if (alive.current && sync.isCurrent()) props.onCreated(saved);
        },
      );
      if (alive.current && sync.isCurrent()) dismiss();
    } catch (failure) {
      if (alive.current && sync.isCurrent()) {
        setError(errorText(failure));
        setErrors(
          apiFieldErrors(failure, {
            start_date: "start",
            due_date: "end",
            schedule: "schedule",
          }),
        );
      }
    } finally {
      pending.current = false;
      if (alive.current) setBusy(false);
    }
  }
  return (
    <div
      ref={panel}
      id={panelId}
      popover="manual"
      role="dialog"
      aria-labelledby={panelId + "-title"}
      aria-busy={busy}
      className="fixed inset-auto m-0 w-[34rem] max-w-[calc(100vw-16px)] overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
      onToggle={(event) => setOpen(event.newState === "open")}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !pending.current) {
          event.stopPropagation();
          event.preventDefault();
          dismiss();
        }
      }}
    >
      <form
        className="gm-gantt-range flex max-h-[inherit] flex-col text-xs"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <header className="grid shrink-0 gap-1 px-4 pt-3 pb-2">
          <h2
            id={panelId + "-title"}
            className="m-0 text-sm font-medium text-neutral-900 dark:text-neutral-100"
          >
            Definir fechas
          </h2>
          <p className="m-0 truncate text-neutral-600 dark:text-neutral-400">
            {task.name}
          </p>
        </header>
        <div
          data-popover-scroll-area
          className="grid min-h-0 gap-4 overflow-y-auto overscroll-contain px-4 pb-2"
        >
          <GanttRangeFields
            active={field}
            setActive={setField}
            onPicked={finishPicking}
            warningBefore={taskCreationDay(task.created_at)}
            busy={busy}
            fields={{
              start: {
                label: "Fecha de inicio",
                name: "start_date",
                value: start,
                min: minimum,
                max: end || maximum,
                change: setStart,
              },
              end: {
                label: "Fecha límite",
                name: "due_date",
                value: end,
                min: start || minimum,
                max: maximum,
                change: setEnd,
              },
            }}
          />
          {(error || errors.start || errors.end) && (
            <p role="alert" className="m-0 text-red-700 dark:text-red-300">
              {errors.start || errors.end || error}{" "}
            </p>
          )}
          <CalendarEditFeedback
            editor={editor}
            busy={busy}
            onPrepared={() => setError("")}
          />
        </div>
        <div className="flex shrink-0 justify-end gap-2 border-t border-neutral-200 px-4 py-2 dark:border-neutral-700">
          <button
            type="button"
            className={ganttControl}
            disabled={busy}
            onClick={dismiss}
          >
            Cancelar
          </button>
          <Button
            type="submit"
            className="py-1!"
            disabled={busy || editor.blocked}
          >
            {busy ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </div>
  );
}
