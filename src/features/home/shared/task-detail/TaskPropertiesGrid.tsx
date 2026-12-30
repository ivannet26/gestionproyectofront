import StatePopup from "../task-popups/StatePopup/StatePopup";
import PriorityPopup from "../task-popups/PriorityPopup/PriorityPopup";
import AssigneeSelector from "../task-popups/AssigneePopup/AssigneeSelector";
import DatePicker from "../DatePicker";
import TagPopup from "../task-popups/TagPopup/TagPopup";
import PriorityBadge from "../../../../shared/components/PriorityBadge/PriorityBadge";
import TaskStateBadge from "../../../../shared/components/TaskStateBadge/TaskStateBadge";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import StatusIcon from "../../../../shared/icons/StatusIcon";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import FlagIcon from "../../../../shared/icons/FlagIcon";
import CalendarIcon from "../../../../shared/icons/CalendarIcon";
import HashIcon from "../../../../shared/icons/HashIcon";
import { tagColor } from "../../../../utils/tagColor";
import { formatTaskDate } from "../../utils/taskHierarchy";
import type {
  Project,
  ProjectCatalogs,
  Task,
  TaskPatchPayload,
  TaskStatePayload,
} from "../../types";
import TaskPropertyField from "./TaskPropertyField";

interface Props {
  task: Task;
  parent?: Task;
  project: Project;
  catalogs: ProjectCatalogs;
  onPatch: (task: Task, data: TaskPatchPayload) => Promise<void>;
  onState: (task: Task, data: TaskStatePayload) => Promise<void>;
}

const empty = (
  <span className="text-neutral-400 dark:text-neutral-500">Vacía</span>
);

export default function TaskPropertiesGrid({
  task,
  parent,
  project,
  catalogs,
  onPatch,
  onState,
}: Props) {
  const selectedState = (project.estados ?? []).find(
    (item) => item.id === task.estado_id,
  );
  const priorityLabel =
    catalogs.priorities.find((item) => item.code === task.priority)?.name ??
    "Sin prioridad";
  const assignees = task.assignees ?? [];
  const canEdit = task.permissions.edit;
  const canChangeState = task.permissions.state;
  const canAssign = task.permissions.assign;

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-1 px-2">
      <TaskPropertyField
        icon={<StatusIcon className="size-4" />}
        label="Estado"
        readOnly={!canChangeState}
        value={
          selectedState ? (
            <TaskStateBadge
              name={selectedState.nombre}
              icon={selectedState.icono}
              color={selectedState.color}
            />
          ) : (
            empty
          )
        }
      >
        {() => (
          <StatePopup
            options={(project.estados ?? []).map((item) => ({
              key: String(item.id),
              name: item.nombre,
              icon: item.icono,
              color: item.color,
              category: item.categoria,
            }))}
            selectedKey={String(task.estado_id ?? "")}
            onSelect={(option) =>
              void onState(task, { estado_id: Number(option.key) })
            }
          />
        )}
      </TaskPropertyField>

      <TaskPropertyField
        icon={<UserIcon className="size-4" />}
        label="Asignados"
        readOnly={!canAssign}
        value={
          assignees.length === 0 ? (
            empty
          ) : (
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex shrink-0 items-center">
                {assignees.slice(0, 3).map((person) => (
                  <Avatar
                    key={person.id}
                    name={person.name}
                    size="xs"
                    className="-ml-1.5 rounded-full border border-white first:ml-0 dark:border-neutral-950"
                  />
                ))}
              </span>
              <span className="min-w-0 truncate text-neutral-700 dark:text-neutral-200">
                {assignees.length === 1
                  ? assignees[0].name
                  : `${assignees.length} asignados`}
              </span>
            </span>
          )
        }
      >
        {() => (
          <AssigneeSelector
            project={project}
            value={assignees.map((item) => item.id)}
            onChange={(value) => void onPatch(task, { responsible_ids: value })}
          />
        )}
      </TaskPropertyField>

      <TaskPropertyField
        icon={<FlagIcon className="size-4" />}
        label="Prioridad"
        readOnly={!canEdit}
        value={
          task.priority == null ? (
            empty
          ) : (
            <PriorityBadge priority={task.priority} label={priorityLabel} />
          )
        }
      >
        {() => (
          <PriorityPopup
            catalogs={catalogs}
            value={task.priority}
            onChange={(value) => void onPatch(task, { priority: value })}
          />
        )}
      </TaskPropertyField>

      <TaskPropertyField
        icon={<CalendarIcon className="size-4" />}
        label="Fecha Inicio"
        readOnly={!canEdit}
        value={
          task.start_date ? (
            <span className="flex min-w-0 items-center gap-2">
              <CalendarIcon className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              <span className="truncate">
                {formatTaskDate(task.start_date)}
              </span>
            </span>
          ) : (
            empty
          )
        }
      >
        {(close) => (
          <DatePicker
            value={task.start_date || ""}
            minDate={parent?.start_date ?? project.start_date ?? undefined}
            maxDate={parent?.due_date ?? project.end_date ?? undefined}
            onChange={(value) =>
              void onPatch(task, { start_date: value || undefined })
            }
            onClose={close}
          />
        )}
      </TaskPropertyField>

      <TaskPropertyField
        icon={<CalendarIcon className="size-4" />}
        label="Fecha Límite"
        readOnly={!canEdit}
        value={
          task.due_date ? (
            <span className="flex min-w-0 items-center gap-2">
              <CalendarIcon className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              <span className="truncate">{formatTaskDate(task.due_date)}</span>
            </span>
          ) : (
            empty
          )
        }
      >
        {(close) => (
          <DatePicker
            value={task.due_date || ""}
            minDate={
              task.start_date ||
              parent?.start_date ||
              project.start_date ||
              undefined
            }
            maxDate={parent?.due_date ?? project.end_date ?? undefined}
            onChange={(value) =>
              void onPatch(task, { due_date: value || undefined })
            }
            onClose={close}
          />
        )}
      </TaskPropertyField>

      <TaskPropertyField
        icon={<HashIcon className="size-4" />}
        label="Etiquetas"
        readOnly={!canEdit}
        value={
          task.labels.length === 0 ? (
            empty
          ) : (
            <span className="flex min-w-0 items-center gap-1.5">
              {task.labels.slice(0, 2).map((label) => (
                <span
                  key={label.id}
                  className={`max-w-24 truncate rounded-full px-2 py-0.5 text-xs lowercase ${tagColor(label.name)}`}
                >
                  {label.name}
                </span>
              ))}
              {task.labels.length > 2 && (
                <span className="shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                  +{task.labels.length - 2}
                </span>
              )}
            </span>
          )
        }
      >
        {() => (
          <TagPopup
            labels={task.labels}
            specialties={catalogs.specialties}
            onChange={(labels) => {
              const specialtyIds = labels.flatMap((label) =>
                label.specialty_id == null ? [] : [label.specialty_id],
              );
              void onPatch(task, { specialty_ids: specialtyIds });
            }}
          />
        )}
      </TaskPropertyField>
    </div>
  );
}
