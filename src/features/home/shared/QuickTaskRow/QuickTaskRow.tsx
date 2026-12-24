import {
  createElement,
  type FormEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from "react";
import type {
  Project,
  ProjectCatalogs,
  ProjectTaskState,
  Task,
} from "../../types";
import { useQuickTaskRow } from "./useQuickTaskRow";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import CalendarIcon from "../../../../shared/icons/CalendarIcon";
import FlagIcon from "../../../../shared/icons/FlagIcon";
import TagIcon from "../../../../shared/icons/TagIcon";
import Button from "../../../../shared/components/Button/Button";
import { usePopup } from "../task-popups/usePopup";
import AssigneeSelector from "../task-popups/AssigneePopup/AssigneeSelector";
import DatePicker from "../DatePicker";
import PriorityPopup from "../task-popups/PriorityPopup/PriorityPopup";
import TagPopup from "../task-popups/TagPopup/TagPopup";
import { themeColor } from "../../utils/themePresentation";

interface QuickTaskRowProps {
  project: Project;
  catalogs: ProjectCatalogs;
  state?: ProjectTaskState;
  groupCode?: string;
  parent?: Task;
  onCreated: (task: Task) => void;
  onClose: (returnFocus?: boolean) => void;
  savingRef?: { current: boolean };
  onDetachedCreated?: (task: Task) => void;
  onBusyChange?: (value: boolean) => void;
  onCheckCreation?: () => void;
}

function Option({
  label,
  icon,
  value,
  children,
}: {
  label: string;
  icon: ReactNode;
  value?: ReactNode;
  children: ReactNode;
}) {
  const { open, setOpen, trigger, panel } = usePopup();
  return (
    <div className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1 rounded-lg p-1 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
      >
        {icon}
        {value ?? null}
      </button>
      {open && (
        <div
          ref={panel}
          className="pointer-events-none fixed z-50 max-w-full overflow-visible"
        >
          {children}
        </div>
      )}
    </div>
  );
}

export default function QuickTaskRow({
  project,
  catalogs,
  state,
  groupCode,
  parent,
  onCreated,
  onClose,
  savingRef,
  onDetachedCreated,
  onBusyChange,
  onCheckCreation,
}: QuickTaskRowProps) {
  const draft = useQuickTaskRow(
    project,
    groupCode,
    onCreated,
    onDetachedCreated,
    parent,
    state,
  );
  const name = useRef<HTMLInputElement>(null);
  const pending = useRef(false);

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

  const minDate = [
    new Date().toLocaleDateString("en-CA"),
    project.start_date ?? "",
    parent?.start_date ?? "",
  ]
    .sort()
    .at(-1)!;

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex w-full items-center gap-2 py-1.5 text-xs"
    >
      <fieldset
        disabled={draft.busy || draft.uncertain}
        className="m-0 flex min-w-0 flex-1 flex-wrap items-center gap-2 border-0 p-0"
      >
        {!parent && <span className="size-5 shrink-0" />}
        {draft.state && (
          <span
            className="shrink-0"
            style={{
              color:
                themeColor(draft.state.color ?? draft.state.tema?.color) ??
                "#737373",
            }}
          >
            {createElement(getIcon(draft.state.tema?.icono), {
              className: "size-4",
              fill: true,
            })}
          </span>
        )}
        <input
          ref={name}
          autoComplete="off"
          maxLength={180}
          placeholder="Nombre de la tarea…"
          value={draft.name}
          onChange={(event) => draft.setName(event.target.value)}
          className="min-w-0 flex-1 border-0 bg-transparent text-sm text-neutral-700 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
        />
        <div className="flex shrink-0 items-center gap-1">
          <Option
            label="Responsable"
            icon={<UserIcon className="size-4" />}
            value={
              draft.responsible.length > 0 ? draft.responsible.length : null
            }
          >
            <AssigneeSelector
              project={{ participants: project.participants }}
              value={draft.responsible}
              onChange={draft.setResponsible}
            />
          </Option>
          <Option
            label="Fecha límite"
            icon={<CalendarIcon className="size-4" />}
            value={draft.dueDate || null}
          >
            <DatePicker
              value={draft.dueDate}
              minDate={minDate}
              maxDate={parent?.due_date ?? project.end_date ?? undefined}
              onChange={draft.setDueDate}
            />
          </Option>
          <Option
            label="Prioridad"
            icon={<FlagIcon className="size-4" />}
            value={draft.priority ?? null}
          >
            <PriorityPopup
              catalogs={catalogs}
              value={draft.priority}
              onChange={(value) => draft.setPriority(value)}
            />
          </Option>
          <Option
            label="Etiquetas"
            icon={<TagIcon className="size-4" />}
            value={draft.labels.length > 0 ? draft.labels.length : null}
          >
            <TagPopup
              labels={draft.labels}
              specialties={catalogs.specialties}
              onChange={draft.setLabels}
            />
          </Option>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="xs"
          className="px-2!"
          onClick={() => !pending.current && onClose(true)}
        >
          Cancelar
        </Button>
        <Button type="submit" className="px-2!" size="xs">
          {draft.busy ? "Guardando" : "Guardar"}
        </Button>
      </fieldset>
      {draft.uncertain && onCheckCreation && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onCheckCreation}
        >
          Consultar tareas
        </Button>
      )}
      {draft.uncertain && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onClose(true)}
        >
          Cerrar borrador
        </Button>
      )}
    </form>
  );
}
