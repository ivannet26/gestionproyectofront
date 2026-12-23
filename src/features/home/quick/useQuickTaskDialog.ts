import { useLayoutEffect, useRef, useState } from "react";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { errorText, sessionVersion } from "../../../core/api/httpClient";
import {
  getTaskDetail,
  updateTaskTitle,
  searchRelatedTasks,
  changeDependency,
  createTaskRelation,
} from "../../../core/services/taskService";
import {
  relationOptions,
  taskOperation,
  type Receipt,
} from "../../../core/services/quickTaskService";
import type {
  RelationKind,
  Task,
  TaskDetailData,
  TaskIdentity,
} from "../../../core/interfaces/task.interface";
// GM requires an explicit dependency type. Quick blocking actions use finish-to-start.
const blockingType = "FS";

export interface Anchor extends TaskIdentity {
  x: number;
  y: number;
  trigger: HTMLElement;
}
type Mode = "menu" | "rename" | "relations" | "picker" | "unschedule";
export interface DialogActions {
  target: Anchor;
  favorite: boolean;
  onFavorite: (name: string) => Promise<void>;
  onClose: () => void;
  onChanged: () => void;
  onUndo: (r: Receipt) => void;
}
export function useQuickTaskDialog({
  target,
  onClose,
  onChanged,
  onUndo,
  onFavorite,
}: DialogActions) {
  const [mode, setMode] = useState<Mode>("menu"),
    [name, setName] = useState(""),
    [query, setQuery] = useState("");
  const [kind, setKind] = useState<RelationKind>("blocks"),
    [custom, setCustom] = useState(""),
    [newType, setNewType] = useState(false);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [confirmingDelete, setConfirmingDelete] = useState(false);
  const [key] = useState(() => crypto.randomUUID()),
    lock = useRef(false),
    panel = useRef<HTMLDialogElement>(null),
    client = useQueryClient();
  const detailKey = [
    "quick-detail",
    sessionVersion(),
    target.projectId,
    target.taskId,
  ];
  const cachedTask =
    client
      .getQueryData<Task[]>(["tasks", target.projectId])
      ?.find((task) => task.id === target.taskId) ??
    client.getQueryData<TaskDetailData>([
      "task",
      sessionVersion(),
      target.projectId,
      target.taskId,
    ])?.task;
  const data = useQuery({
    queryKey: detailKey,
    queryFn: () => getTaskDetail(target),
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
  const task = data.data?.task ?? cachedTask;
  const options = useQuery({
    queryKey: ["relation-options", sessionVersion(), target.projectId],
    queryFn: () => relationOptions(target),
    enabled: mode === "relations",
  });
  const results = useInfiniteQuery({
    queryKey: [
      "quick-candidates",
      sessionVersion(),
      target.projectId,
      target.taskId,
      kind,
      query,
      custom,
    ],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      searchRelatedTasks(
        target,
        kind,
        query,
        pageParam,
        kind === "custom" ? custom : undefined,
      ),
    getNextPageParam: (page) => page.next_cursor ?? undefined,
    enabled: mode === "picker",
  });
  const candidates = results.data?.pages.flatMap((page) => page.items);
  const ready = Boolean(task);
  useLayoutEffect(() => {
    const node = panel.current!;
    node.showModal();
    return () => {
      node.close();
      target.trigger.focus({ preventScroll: true });
    };
  }, [target]);
  useLayoutEffect(() => {
    const node = panel.current!;
    const place = () => {
      node.style.left =
        Math.max(
          4,
          Math.min(target.x, window.innerWidth - node.offsetWidth - 4),
        ) + "px";
      node.style.top =
        Math.max(
          4,
          Math.min(target.y, window.innerHeight - node.offsetHeight - 4),
        ) + "px";
    };
    const observer = new ResizeObserver(place);
    observer.observe(node);
    window.addEventListener("resize", place);
    place();
    const first = node.querySelector<HTMLInputElement>("input");
    if (first) {
      first.focus();
      first.select();
    } else node.querySelector<HTMLElement>("button:enabled")?.focus();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [mode, target, ready]);
  function pick(relation: RelationKind, label = "", fresh = false) {
    setKind(relation);
    setCustom(label);
    setNewType(fresh);
    setQuery("");
    setMode("picker");
    setError("");
  }
  async function execute(fn: () => Promise<unknown>): Promise<boolean> {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await fn();
      onChanged();
      onClose();
      return true;
    } catch (e) {
      setError(errorText(e));
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const title = {
    menu: "Acciones de tarea",
    rename: "Cambiar el nombre",
    relations: "Relaciones",
    picker: newType
      ? "Crear relación"
      : kind === "custom"
        ? custom
        : kind === "blocks"
          ? "Esta tarea bloquea…"
          : "Esta tarea está bloqueada por…",
    unschedule: "Desprogramar tarea",
  }[mode];
  function link(id: number) {
    return execute(() =>
      kind === "custom"
        ? createTaskRelation(target, id, custom.trim())
        : changeDependency(
            target.projectId,
            kind === "blocks" ? id : target.taskId,
            kind === "blocks" ? target.taskId : id,
            false,
            blockingType,
          ),
    );
  }
  function save() {
    if (!task) return;
    return execute(async () => {
      if (mode === "rename")
        await updateTaskTitle(target.projectId, target.taskId, name.trim());
      else if (mode === "unschedule") {
        const fresh =
          data.isSuccess && !data.isStale
            ? data.data
            : await client.fetchQuery({
                queryKey: detailKey,
                queryFn: () => getTaskDetail(target),
                staleTime: 0,
              });
        if (fresh.task.quick_revision) {
          const receipt = await taskOperation(
            target,
            mode,
            fresh.task.quick_revision,
            key,
          );
          onUndo(receipt);
        }
      }
    });
  }
  async function deleteCurrentTask() {
    const deleted = await execute(async () => {
      const revision = task?.quick_revision ?? (await client.fetchQuery({
        queryKey: detailKey,
        queryFn: () => getTaskDetail(target),
        staleTime: 0,
      })).task.quick_revision;
      if (!revision) throw new Error("Vuelve a abrir la tarea antes de eliminarla.");
      onUndo(await taskOperation(target, "archive", revision, key));
    });
    if (!deleted) setConfirmingDelete(false);
  }
  return {
    panel,
    title,
    mode,
    setMode,
    busy,
    task,
    options,
    results,
    candidates,
    pick,
    link,
    save,
    custom,
    setCustom,
    newType,
    kind,
    query,
    setQuery,
    name,
    setName,
    confirmingDelete,
    setConfirmingDelete,
    deleteCurrentTask,
    toggleFavorite: () => task && execute(() => onFavorite(task.name)),
    message:
      error ||
      (data.error || options.error || results.error
        ? errorText(data.error || options.error || results.error)
        : ""),
  };
}
