import { useContext } from "react";
import type { CSSProperties } from "react";
import type { IColumnConfig } from "@svar-ui/react-gantt";
import type { GanttColumnId } from "./ganttColumns";
import type { GanttRow } from "./types";
import { TaskActions } from "./ganttActionsContext";
import { StateLabel } from "./TaskCell";
import TaskDateValue from "../../shared/task-fields/TaskDateValue";
import { taskDueGroup } from "../../utils/taskGrouping";
import { taskAssignees } from "../../utils/taskAssignees";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import Tooltip from "../../../../shared/Tooltip";
import FlagIcon from "../../../../shared/icons/FlagIcon";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import RelationIcon from "../../../../shared/icons/RelationIcon";
import CalendarIcon from "../../../../shared/icons/CalendarIcon";
import { getPriority } from "../../../../shared/components/PriorityBadge/priorityMeta";

type CellProps = Parameters<NonNullable<IColumnConfig["cell"]>>[0];
const dash = <span className="text-neutral-500 dark:text-neutral-400">—</span>;

export function taskMetadataCell(
  column: GanttColumnId,
): NonNullable<IColumnConfig["cell"]> {
  return function MetadataCell({ row }: CellProps) {
    const actions = useContext(TaskActions);
    const gantt = row as unknown as GanttRow;
    const task = actions.metadata?.tasks.get(gantt.id);
    if (!task) return null;
    if (column === "gmPriority") {
      const priorityMeta = getPriority(task.priority);
      const name = actions.metadata?.priorities.find(
        ({ code }) => code === task.priority,
      )?.name;
      return (
        <Tooltip label={name ?? priorityMeta.label}>
          {(id) => (
            <span tabIndex={0} aria-describedby={id} className="rounded-sm">
              <FlagIcon
                fill={task.priority !== null}
                className={`size-4 ${priorityMeta.textClass}`}
              />
            </span>
          )}
        </Tooltip>
      );
    }
    if (column === "gmDependencies") {
      const counts = actions.metadata?.dependencies.get(task.id);
      if (!counts) return dash;
      const label = [
        counts.outgoing && `Bloquea: ${counts.outgoing}`,
        counts.incoming && `Bloqueada por: ${counts.incoming}`,
      ]
        .filter(Boolean)
        .join(" · ");
      return (
        <Tooltip label={label}>
          {(id) => (
            <span
              tabIndex={0}
              aria-describedby={id}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-neutral-200 px-1 py-0.5 tabular-nums dark:border-neutral-700"
            >
              <RelationIcon className="size-4 text-neutral-500 dark:text-neutral-400" />
              <span aria-hidden="true">
                {counts.outgoing > 0 && <span>↑ {counts.outgoing}</span>}
                {counts.incoming > 0 && (
                  <span className={counts.outgoing ? "ml-1" : undefined}>
                    ↓ {counts.incoming}
                  </span>
                )}
              </span>
            </span>
          )}
        </Tooltip>
      );
    }
    if (column === "gmResponsible") {
      const people = taskAssignees(task);
      return (
        <Tooltip
          label={
            people.map((person) => person.name).join(", ") ||
            "Sin persona asignada"
          }
        >
          {(id) => (
            <span
              tabIndex={0}
              aria-describedby={id}
              className="inline-flex items-center gap-0.5 rounded-sm"
            >
              {people.length ? (
                people
                  .slice(0, 2)
                  .map((person) => (
                    <Avatar
                      key={person.id}
                      name={person.name}
                      size="xs"
                      className="rounded-full text-xs"
                    />
                  ))
              ) : (
                <UserIcon className="size-4 text-neutral-400 dark:text-neutral-500" />
              )}
              {people.length > 2 && (
                <span className="tabular-nums">+{people.length - 2}</span>
              )}
            </span>
          )}
        </Tooltip>
      );
    }
    if (column === "gmCreator") {
      return task.created_by_name ? (
        <Tooltip label={task.created_by_name}>
          {(id) => (
            <span
              tabIndex={0}
              aria-describedby={id}
              className="min-w-0 truncate rounded-sm"
            >
              {task.created_by_name}
            </span>
          )}
        </Tooltip>
      ) : (
        dash
      );
    }
    if (column === "gmStateName") {
      return (
        <span
          style={{ "--gm-state-color": gantt.gmState.color } as CSSProperties}
          className="inline-flex min-w-0 items-center rounded-lg bg-[color-mix(in_srgb,var(--gm-state-color)_12%,transparent)] px-1.5 py-0.5 dark:bg-[color-mix(in_srgb,var(--gm-state-color)_23%,transparent)]"
        >
          <StateLabel {...gantt.gmState} />
        </span>
      );
    }
    const due = column === "gmDueDate";
    const value = due ? gantt.gmDueDate : gantt.gmStartDate;
    if (!value)
      return actions.metadata?.canEditDates(task) ? (
        <button
          type="button"
          aria-label={`Definir ${due ? "fecha límite" : "fecha de inicio"} de ${task.name}`}
          className="rounded-lg p-1 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
          onClick={(event) => {
            event.stopPropagation();
            actions.metadata?.editDates(task, {
              node: event.currentTarget,
              field: due ? "end" : "start",
            });
          }}
        >
          <CalendarIcon className="size-4" />
        </button>
      ) : (
        dash
      );
    const late =
      due &&
      taskDueGroup({ ...task, due_date: value }, actions.metadata?.today ?? "")
        .key === "overdue";
    return (
      <time
        dateTime={value}
        className={`whitespace-nowrap tabular-nums ${late ? "text-red-700 dark:text-red-400" : ""}`}
      >
        <TaskDateValue value={value} createdAt={task.created_at} short />
        {late && <span className="sr-only"> · Con atraso</span>}
      </time>
    );
  };
}
