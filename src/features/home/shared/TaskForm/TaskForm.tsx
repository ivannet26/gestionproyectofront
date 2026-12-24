import type { ReactNode } from "react";
import Form from "../../../../shared/components/Form/Form";
import StatePopup from "../task-popups/StatePopup/StatePopup";
import AssigneeSelector from "../task-popups/AssigneePopup/AssigneeSelector";
import TagPopup from "../task-popups/TagPopup/TagPopup";
import DatePicker from "../DatePicker";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import CalendarIcon from "../../../../shared/icons/CalendarIcon";
import PriorityBadge from "../../../../shared/components/PriorityBadge/PriorityBadge";
import PriorityPopup from "../task-popups/PriorityPopup/PriorityPopup";
import HashIcon from "../../../../shared/icons/HashIcon";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import { useTaskForm, type TaskFormOperation } from "./hooks/useTaskForm";
import type { Project, Task } from "../../../../core/interfaces/task.interface";
import type { ProjectCatalogs } from "../../../../core/interfaces/project.interface";
import type { ProjectTaskConfiguration } from "../../../../core/interfaces/task.interface";
import { usePopup } from "../task-popups/usePopup";

function TaskOption({
  icon,
  label,
  children,
  className,
  style,
}: {
  icon?: ReactNode;
  label: ReactNode;
  children: ReactNode;
  className?: string;
  style?: { backgroundColor?: string; borderColor?: string };
}) {
  const { open, setOpen, trigger, panel } = usePopup();
  return (
    <div className="relative inline-flex shrink-0">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(!open)}
        style={style}
        className={`inline-flex items-center gap-1.5 rounded-md border px-1.5 py-1 text-xs leading-4 ${
          className ??
          "border-neutral-200 text-neutral-500 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800"
        }`}
      >
        {icon}
        {label}
      </button>
      {open && (
        <div
          ref={panel}
          className="fixed z-50 max-w-full pointer-events-none overflow-visible"
        >
          {children}
        </div>
      )}
    </div>
  );
}

type Props = TaskFormOperation & {
  project: Project;
  catalogs: ProjectCatalogs;
  parent?: Task;
  initialState?: string;
  onConfigured: (configuration: ProjectTaskConfiguration) => void;
  onClose: () => void;
};

export default function TaskForm({
  project,
  catalogs,
  parent,
  initialState,
  onConfigured,
  onClose,
  ...operation
}: Props) {
  const form = useTaskForm({
    project,
    catalogs,
    parent,
    initialState,
    ...operation,
    onConfigured,
  });
  const states = [...(project.estados ?? [])].sort(
    (a, b) => a.orden - b.orden || a.id - b.id,
  );
  const options = states.map((state) => ({
    key: String(state.id),
    name: state.nombre,
    icon: state.icono,
    color: state.color,
    category: state.categoria,
  }));

  return (
    <Form
      title={
        operation.task
          ? "Editar datos"
          : parent
            ? "Nueva subtarea"
            : "Nueva tarea"
      }
      submitLabel={
        operation.task ? "Guardar" : parent ? "Crear subtarea" : "Crear tarea"
      }
      size="md"
      submitting={form.busy}
      onClose={onClose}
      onSubmit={form.submit}
    >
      <div className="col-span-2 grid min-w-0 gap-1">
        <div
          className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 w-fit bg-neutral-100 py-1 px-1.5 rounded-md 
        dark:bg-neutral-900 mb-1"
        >
          <ListIcon className="size-4 shrink-0" />
          <span className="min-w-0">
            {project.name}
            {parent && ` · Subtarea de ${parent.name}`}
          </span>
        </div>
        <input
          data-initial-focus
          className="w-full rounded-lg border border-neutral-200 bg-transparent px-2 py-1.5 text-lg text-neutral-700 
          placeholder:text-neutral-400 focus:border-neutral-300 focus:outline-none dark:border-neutral-800 dark:text-neutral-100 
          dark:focus:border-neutral-800"
          required
          maxLength={180}
          value={form.name}
          placeholder="Escribe el nombre de la tarea"
          onChange={(event) => form.setName(event.target.value)}
        />
      </div>

      <div className="col-span-2">
        <textarea
          readOnly={Boolean(operation.task && !project.permissions.manage)}
          rows={4}
          maxLength={10000}
          value={form.description}
          className="w-full resize-none rounded-lg border border-neutral-200 px-2 py-2 text-sm text-neutral-700 placeholder:text-neutral-400 
          focus:border-neutral-300 focus:outline-none dark:border-neutral-800 dark:text-neutral-100 dark:focus:border-neutral-800"
          placeholder="Añade una descripción (opcional)…"
          onChange={(event) => form.setDescription(event.target.value)}
        />
      </div>

      <div className="col-span-2 flex flex-wrap items-center gap-2">
        {!operation.task &&
          (() => {
            const selected = options.find(
              (option) => option.key === form.stateCode,
            );
            return (
              <TaskOption
                label={
                  <span className="uppercase">
                    {selected?.name ?? "Seleccionar estado"}
                  </span>
                }
                className={
                  selected?.color
                    ? "border-transparent text-neutral-50"
                    : undefined
                }
                style={
                  selected?.color
                    ? {
                        backgroundColor: selected.color,
                        borderColor: selected.color,
                      }
                    : undefined
                }
              >
                <StatePopup
                  options={options}
                  selectedKey={form.stateCode}
                  onSelect={(option) => form.setStateCode(option.key)}
                />
              </TaskOption>
            );
          })()}

        {form.canAssign && (
          <TaskOption
            icon={<UserIcon className="size-4" />}
            label={
              form.responsible.length
                ? `${form.responsible.length} responsables`
                : "Sin persona asignada"
            }
          >
            <AssigneeSelector
              project={{ participants: project.participants }}
              value={form.responsible}
              onChange={form.setResponsible}
            />
          </TaskOption>
        )}

        <TaskOption
          icon={<CalendarIcon className="size-4" />}
          label={form.dueDate || "Sin fecha de fin"}
        >
          <DatePicker
            value={form.dueDate}
            minDate={form.creationMin}
            maxDate={parent?.due_date ?? project.end_date ?? undefined}
            onChange={form.setDueDate}
          />
        </TaskOption>

        <TaskOption
          icon={
            <PriorityBadge
              priority={form.priority}
              label={
                catalogs.priorities.find((item) => item.code === form.priority)
                  ?.name ?? "Sin prioridad"
              }
            />
          }
          label={<></>}
        >
          <PriorityPopup
            catalogs={catalogs}
            value={form.priority}
            onChange={(value) => form.setPriority(value)}
          />
        </TaskOption>

        <TaskOption
          icon={<HashIcon className="size-4" />}
          label={
            form.labels.length
              ? `${form.labels.length} ${form.labels.length === 1 ? "Etiqueta" : "Etiquetas"}`
              : "Sin etiquetas"
          }
        >
          <TagPopup
            labels={form.labels}
            specialties={catalogs.specialties}
            onChange={form.setLabels}
          />
        </TaskOption>
      </div>
    </Form>
  );
}
