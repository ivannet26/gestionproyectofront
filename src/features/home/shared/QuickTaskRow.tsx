import { createElement, type FormEvent, useLayoutEffect, useRef } from "react";
import { taskCreationStart } from "./task-fields/taskDates";
import TaskOptionalProperties from "./task-form/TaskOptionalProperties";
import type { Project, ProjectCatalogs, Task } from "../types";
import { useQuickTask } from "../views/List/hooks/useQuickTask";
import TaskStateBadge from "../../../shared/components/TaskStateBadge/TaskStateBadge";
import { getIcon } from "../../../shared/icons/icon-catalog";

export default function QuickTaskRow({
  project,
  catalogs,
  groupCode,
  onCreated,
  onClose,
  savingRef,
  onDetachedCreated,
  parent,
  onBusyChange,
  onCheckCreation,
}: {
  project: Project;
  catalogs: ProjectCatalogs;
  groupCode?: string;
  onCreated: (task: Task) => void;
  onClose: (returnFocus?: boolean) => void;
  savingRef?: { current: boolean };
  onDetachedCreated?: (task: Task) => void;
  parent?: Task;
  onBusyChange?: (value: boolean) => void;
  onCheckCreation?: () => void;
}) {
  const draft = useQuickTask(
    project,
    groupCode,
    onCreated,
    onDetachedCreated,
    parent,
  );
  const name = useRef<HTMLInputElement>(null);
  const pending = useRef(false);
  const differentState = Boolean(
    groupCode && draft.state && draft.state.code !== groupCode,
  );

  useLayoutEffect(() => {
    name.current?.focus();
  }, []);

  useLayoutEffect(() => {
    onBusyChange?.(draft.busy || draft.uncertain);
  }, [draft.busy, draft.uncertain, onBusyChange]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    onBusyChange?.(true);
    if (savingRef) savingRef.current = true;
    void draft
      .save()
      .then((saved) => {
        if (saved) onClose(true);
      })
      .finally(() => {
        pending.current = false;
        onBusyChange?.(false);
        if (savingRef) savingRef.current = false;
      });
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex w-full flex-wrap items-center gap-2.5 py-1.5 pr-3 text-xs"
    >
      <fieldset
        disabled={draft.busy || draft.uncertain}
        className="m-0 flex min-w-0 flex-1 items-center gap-2.5 border-0 p-0"
      >
        {!parent && <span className="size-5 shrink-0" />}
        {draft.state &&
          createElement(getIcon(draft.state.tema?.icono), {
            className: "size-4 shrink-0 text-neutral-500 dark:text-neutral-400",
            fill: true,
          })}
        <input
          ref={name}
          name="name"
          autoComplete="off"
          maxLength={180}
          placeholder="Nombre de la tarea…"
          value={draft.name}
          onChange={(event) => draft.setName(event.target.value)}
          className="w-full max-w-xs min-w-0 border-0 bg-transparent text-sm text-neutral-700 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
        />
        {differentState && draft.state && (
          <TaskStateBadge
            name={draft.state.name}
            icon={draft.state.tema?.icono}
            color={draft.state.color ?? draft.state.tema?.color}
          />
        )}
        <div className="flex shrink-0 items-center gap-1.5">
          <TaskOptionalProperties
            compact
            project={project}
            catalogs={catalogs}
            responsible={draft.responsible}
            dueDate={draft.dueDate}
            min={taskCreationStart(project.start_date, parent?.start_date)}
            max={parent?.due_date ?? project.end_date ?? undefined}
            priority={draft.priority}
            labels={draft.labels}
            errors={draft.errors}
            onResponsible={draft.setResponsible}
            onDate={draft.setDueDate}
            onPriority={draft.setPriority}
            onLabels={draft.setLabels}
          />
        </div>
        <button
          type="button"
          onClick={() => !pending.current && onClose(true)}
          className="px-2 py-1 text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="rounded-lg bg-neutral-800 px-2.5 py-1 font-medium text-neutral-100 hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-800 dark:hover:bg-neutral-200"
        >
          {draft.busy ? "Guardando…" : "Guardar"}
        </button>
      </fieldset>
      {draft.uncertain && onCheckCreation && (
        <button
          type="button"
          className="rounded-lg px-2 py-1 text-xs underline"
          onClick={onCheckCreation}
        >
          Consultar tareas antes de otra creación
        </button>
      )}
      {draft.uncertain && (
        <button
          type="button"
          className="rounded-lg px-2 py-1 text-xs underline"
          onClick={() => onClose(true)}
        >
          Cerrar borrador sin reenviar
        </button>
      )}
      {(draft.errors["task-name"] || draft.error) && (
        <p className="w-full text-red-700 dark:text-red-400">
          {draft.errors["task-name"] ?? draft.error}
        </p>
      )}
    </form>
  );
}
