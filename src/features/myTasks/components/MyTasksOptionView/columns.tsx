import PriorityBadge from "../../../../shared/components/PriorityBadge/PriorityBadge";
import type { TableColumn } from "../../../../shared/components/Table/Table";
import TaskStateBadge from "../../../../shared/components/TaskStateBadge/TaskStateBadge";
import type { MyWorkTaskRow } from "../../types";

export function buildOptionColumns(
  showUpdatedAt: boolean,
  onOpen: (row: MyWorkTaskRow) => void,
): TableColumn<MyWorkTaskRow>[] {
  const columns: TableColumn<MyWorkTaskRow>[] = [
    {
      key: "number",
      header: "#",
      headerClassName: "w-12",
      render: (row) => (
        <span className="text-neutral-500 dark:text-neutral-400">
          {row.number}
        </span>
      ),
    },
    {
      key: "name",
      header: "Nombre",
      render: (row) => (
        <button
          type="button"
          onClick={() => onOpen(row)}
          className="flex min-w-0 items-center gap-2 text-left text-neutral-800 dark:text-neutral-100"
        >
          <span className="truncate font-medium">{row.name}</span>
          <span className="shrink-0 text-neutral-400 dark:text-neutral-500">
            ? {row.projectName}
          </span>
        </button>
      ),
    },
    {
      key: "state",
      header: "Estado",
      headerClassName: "w-40",
      render: (row) => (
        <TaskStateBadge
          name={row.stateName}
          icon={row.stateIcon}
          color={row.stateColor}
        />
      ),
    },
    {
      key: "priority",
      header: "Prioridad",
      headerClassName: "w-32",
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
  ];

  if (showUpdatedAt) {
    columns.push({
      key: "updatedAt",
      header: "Actualizado",
      headerClassName: "w-32",
      render: (row) => (
        <span className="whitespace-nowrap text-neutral-500 dark:text-neutral-400">
          {row.updatedAt}
        </span>
      ),
    });
  }

  columns.push({
    key: "dueDate",
    header: "Fecha límite",
    headerClassName: "w-32",
    render: (row) => (
      <span
        className={`whitespace-nowrap ${
          row.overdue
            ? "text-red-600 dark:text-red-400"
            : "text-neutral-600 dark:text-neutral-300"
        }`}
      >
        {row.dueDate}
      </span>
    ),
  });

  return columns;
}
