import type { TableColumn } from "../../../../shared/components/Table/Table";
import TaskStateBadge from "../../../../shared/components/TaskStateBadge/TaskStateBadge";
import type { MyTaskRow } from "../../types";
import { formatShortDate } from "../../utils/format";

export function buildTaskColumns(
  onOpen: (task: MyTaskRow) => void,
): TableColumn<MyTaskRow>[] {
  return [
    {
      key: "name",
      header: "Tarea",
      render: (task) => (
        <button
          type="button"
          onClick={() => onOpen(task)}
          className="block w-full truncate text-left text-neutral-700 dark:text-neutral-200"
        >
          {task.name}
        </button>
      ),
    },
    {
      key: "project",
      header: "Proyecto",
      headerClassName: "w-28",
      render: (task) => (
        <span className="block truncate text-neutral-500 dark:text-neutral-400">
          {task.project}
        </span>
      ),
    },
    {
      key: "state",
      header: "Estado",
      headerClassName: "w-28",
      render: (task) => (
        <TaskStateBadge
          name={task.state}
          icon={task.icon}
          color={task.stateColor}
        />
      ),
    },
    {
      key: "dueDate",
      header: "Vence",
      headerClassName: "w-20",
      render: (task) => (
        <span
          className={`whitespace-nowrap ${
            task.overdue
              ? "text-red-600 dark:text-red-400"
              : "text-neutral-500 dark:text-neutral-400"
          }`}
        >
          {formatShortDate(task.dueDate)}
        </span>
      ),
    },
  ];
}
