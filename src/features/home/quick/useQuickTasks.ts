import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "react-router";
import { errorText } from "../../../core/api/httpClient";
import { useToast } from "../../../hooks/useToast";
import {
  listFavorites,
  setFavorite,
  undoTaskOperation,
  type Favorite,
  type Receipt,
} from "../../../core/services/quickTaskService";
import type { Task } from "../../../core/interfaces/task.interface";
import type { Anchor } from "./useQuickTaskDialog";
interface Notice extends Receipt {
  target: Anchor;
  label: string;
  deadline: number;
}
export function useQuickTasks(userId: number) {
  const { pathname } = useLocation(),
    client = useQueryClient(),
    { addToast } = useToast();
  const favorites = useQuery({
    queryKey: ["favorites", userId],
    queryFn: listFavorites,
  });
  const [target, setTarget] = useState<Anchor | null>(null),
    [notices, setNotices] = useState<Notice[]>([]);
  const pending = useRef(new Set<string>());
  useEffect(() => {
    const select = (event: MouseEvent | KeyboardEvent) => {
      const keyboard = event instanceof KeyboardEvent;
      if (
        keyboard &&
        event.key !== "ContextMenu" &&
        !(event.shiftKey && event.key === "F10")
      )
        return;
      if (!(event.target instanceof Element)) return;
      const row = event.target.closest<HTMLElement>(
        "[data-task-id],[data-gantt-calendar-task],[data-gantt-tree-id],[data-gantt-label-task],[data-gantt-missing-dates],[data-gantt-offscreen],.gm-task-gantt .wx-row[data-id]",
      );
      if (!row) return;
      const id = Number(
        row.dataset.taskId ??
          row.dataset.ganttCalendarTask ??
          row.dataset.ganttTreeId ??
          row.dataset.ganttLabelTask ??
          row.dataset.ganttMissingDates ??
          row.dataset.ganttOffscreen ??
          row.dataset.id,
      );
      const projectId = Number(
        row.dataset.projectId ?? pathname.match(/\/proyectos\/(\d+)/)?.[1],
      );
      if (!(id > 0 && projectId > 0)) return;
      event.preventDefault();
      const rect = row.getBoundingClientRect(),
        trigger =
          event.target.closest<HTMLElement>("button,a,[tabindex]") ?? row;
      if (trigger.tabIndex < 0) trigger.tabIndex = -1;
      setTarget({
        projectId,
        taskId: id,
        x: keyboard ? rect.left : event.clientX,
        y: keyboard ? rect.bottom : event.clientY,
        trigger,
      });
    };
    document.addEventListener("contextmenu", select);
    document.addEventListener("keydown", select);
    return () => {
      document.removeEventListener("contextmenu", select);
      document.removeEventListener("keydown", select);
    };
  }, [pathname]);
  useEffect(() => {
    if (!notices.length) return;
    const timer = window.setTimeout(
      () => setNotices((items) => items.filter((n) => n.deadline > Date.now())),
      Math.max(0, Math.min(...notices.map((n) => n.deadline)) - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [notices]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = client.getQueryCache().subscribe((event) => {
      if (event.type !== "updated" || event.action.type !== "success") return;
      const [scope, projectId] = event.query.queryKey;
      if (scope !== "tasks" && scope !== "project") return;
      const saved = client.getQueryData<Favorite[]>(["favorites", userId]);
      const data = event.query.state.data;
      if (!saved || !data) return;
      const changed =
        scope === "project"
          ? saved.some(
              (f) =>
                f.project_id === projectId &&
                f.task_id === null &&
                f.name !== (data as { name: string }).name,
            )
          : saved.some(
              (f) =>
                f.project_id === projectId &&
                f.task_id !== null &&
                (data as Task[]).find((t) => t.id === f.task_id)?.name !==
                  f.name,
            );
      if (!changed) return;
      clearTimeout(timer);
      timer = setTimeout(
        () =>
          void client.invalidateQueries({ queryKey: ["favorites", userId] }),
        40,
      );
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [client, userId]);
  function changed() {
    const scopes = new Set([
      "tasks",
      "project",
      "projects",
      "favorites",
      "my-tasks",
      "my-work-summary",
      "task",
      "task-relations",
      "task-activity",
      "task-subtasks",
      "projectCharts",
      "relation-options",
      "quick-candidates",
    ]);
    void client.invalidateQueries({
      predicate: (q) => scopes.has(String(q.queryKey[0])),
    });
  }
  async function favorite(item: Favorite, enabled: boolean) {
    await setFavorite(item, enabled);
    await client.invalidateQueries({ queryKey: ["favorites", userId] });
    if (!item.task_id) changed();
  }
  function report(e: unknown) {
    addToast({
      icon: "error",
      title: "No se pudo completar la acción",
      message: errorText(e),
    });
  }
  const items = favorites.data ?? [],
    marked = items.some(
      (i) => i.project_id === target?.projectId && i.task_id === target?.taskId,
    );

  function offerUndo(receipt: Receipt, action: "delete" | "unschedule") {
    if (!target) return;
    if (action === "delete") {
      window.dispatchEvent(
        new CustomEvent("gm:task-archived", {
          detail: { projectId: target.projectId, taskId: target.taskId },
        }),
      );
      client.setQueryData<Task[]>(["tasks", target.projectId], (tasks) =>
        tasks?.filter((t) => t.id !== target.taskId),
      );
    }
    if (receipt.undone || !receipt.remaining_ms) return;
    const notice = {
      ...receipt,
      target,
      label: action === "delete" ? "Tarea eliminada" : "Tarea desprogramada",
      deadline: Date.now() + receipt.remaining_ms,
    };
    setNotices((current) => [
      ...current.filter((n) => n.key !== receipt.key),
      notice,
    ]);
  }
  function dismiss(key: string) {
    setNotices((s) => s.filter((n) => n.key !== key));
  }
  async function undo(n: Notice) {
    if (pending.current.has(n.key)) return;
    pending.current.add(n.key);
    try {
      await undoTaskOperation(n.target, n.key);
      dismiss(n.key);
      changed();
    } catch (e) {
      report(e);
    } finally {
      pending.current.delete(n.key);
    }
  }
  return {
    items,
    marked,
    favorite,
    report,
    notices,
    target,
    setTarget,
    changed,
    offerUndo,
    dismiss,
    undo,
  };
}
