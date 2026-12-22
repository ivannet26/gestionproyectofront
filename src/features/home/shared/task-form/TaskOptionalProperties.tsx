import { useId } from "react";
import CalendarIcon from "../../../../shared/icons/CalendarIcon";
import FlagIcon from "../../../../shared/icons/FlagIcon";
import HashIcon from "../../../../shared/icons/HashIcon";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import type {
  Label,
  Project,
} from "../../../../core/interfaces/task.interface";
import type { ProjectCatalogs } from "../../../../core/interfaces/project.interface";
import type { FieldErrors } from "../../utils/formErrors";
import AssigneeSelector from "../task-fields/ResponsiblePicker/AssigneeSelector";
import LabelEditor from "../task-fields/LabelEditor";
import DatePicker from "../task-fields/DatePicker";
import { formatTaskDate } from "../../utils/taskHierarchy";
import TaskProperty from "../task-fields/TaskProperty";
import PriorityOptions from "../task-fields/PriorityOptions";
import TaskDateValue from "../task-fields/TaskDateValue";
import { isPastTaskDate } from "../task-fields/taskDates";

export default function TaskOptionalProperties({
  project,
  catalogs,
  responsible,
  dueDate,
  priority,
  labels,
  onResponsible,
  onDate,
  onPriority,
  onLabels,
  errors = {},
  compact = false,
  min,
  max,
  canAssign = project.permissions.assign_tasks,
}: {
  project: Project;
  catalogs: ProjectCatalogs;
  responsible: number[];
  dueDate: string;
  priority: number | null;
  labels: Label[];
  onResponsible: (value: number[]) => void;
  onDate: (value: string) => void;
  onPriority: (value: number | null) => void;
  onLabels: (value: Label[]) => void;
  errors?: FieldErrors;
  compact?: boolean;
  min?: string;
  max?: string;
  canAssign?: boolean;
}) {
  const instance = useId();
  const id = (field: string) =>
    compact ? `${instance}-${field}` : `task-${field}`;
  const selected = project.participants.filter((worker) =>
    responsible.map(Number).includes(Number(worker.id)),
  );

  return (
    <>
      {canAssign ? (
        <TaskProperty
          id={id("responsible")}
          label="Responsables"
          icon={UserIcon}
          error={errors["task-responsible"]}
          compact={compact}
          selected={responsible.length > 0}
          content={compact ? <UserIcon className="size-4" /> : undefined}
          value={
            responsible.length
              ? selected.map((person) => person.name).join(", ") ||
                "Responsables no disponibles"
              : "Sin persona asignada"
          }
        >
          {() => (
            <AssigneeSelector
              project={{ participants: project.participants }}
              value={responsible}
              onChange={onResponsible}
            />
          )}
        </TaskProperty>
      ) : (
        <TaskProperty
          id={id("responsible")}
          label="Responsable · Asignación administrada"
          value={
            compact
              ? "Tus tareas se asignan a ti según los permisos actuales"
              : "Tú"
          }
          icon={UserIcon}
          compact={compact}
          disabled
          content={compact ? <UserIcon className="size-4" /> : undefined}
        >
          {() => null}
        </TaskProperty>
      )}
      <TaskProperty
        id={id("due")}
        label={`Fecha límite${isPastTaskDate(dueDate) ? " · Fecha anterior a hoy" : ""}`}
        value={dueDate ? formatTaskDate(dueDate) : "Sin fecha límite"}
        icon={CalendarIcon}
        compact={compact}
        bare
        selected={Boolean(dueDate)}
        content={
          compact ? (
            <span
              className={
                isPastTaskDate(dueDate)
                  ? "text-red-600 dark:text-red-400"
                  : ""
              }
            >
              <CalendarIcon className="size-4" />
            </span>
          ) : (
            <>
              <CalendarIcon className="size-4" />
              <TaskDateValue value={dueDate} />
            </>
          )
        }
        error={errors["task-due"]}
      >
        {(close) => (
          <DatePicker
            title="Fecha límite"
            value={dueDate}
            minDate={min ?? project.start_date ?? undefined}
            maxDate={max ?? project.end_date ?? undefined}
            onChange={onDate}
            onClose={close}
          />
        )}
      </TaskProperty>
      <TaskProperty
        id={id("priority")}
        label="Prioridad"
        value={
          catalogs.priorities.find((item) => item.code === priority)?.name ??
          "Sin prioridad"
        }
        icon={FlagIcon}
        compact={compact}
        selected={priority !== null}
        content={compact ? <FlagIcon className="size-4" /> : undefined}
        error={errors["task-priority"]}
      >
        {(close) => (
          <PriorityOptions
            priorities={catalogs.priorities}
            value={priority}
            onChange={(value) => {
              onPriority(value);
              close();
            }}
          />
        )}
      </TaskProperty>
      <TaskProperty
        id={id("labels")}
        label="Etiquetas"
        value={
          labels.length ? `${labels.length} seleccionadas` : "Sin etiquetas"
        }
        icon={HashIcon}
        compact={compact}
        selected={labels.length > 0}
        content={compact ? <HashIcon className="size-4" /> : undefined}
        error={errors["task-labels"]}
      >
        {() => (
          <LabelEditor
            title="Etiquetas de la tarea"
            compact
            labels={labels}
            onChange={onLabels}
            specialties={catalogs.specialties}
          />
        )}
      </TaskProperty>
    </>
  );
}


