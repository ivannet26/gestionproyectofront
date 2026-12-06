import { createElement } from "react";
import { Link } from "react-router";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import Table, { type TableColumn } from "../../../shared/components/Table/Table";
import FlagIcon from "../../../shared/icons/FlagIcon";
import { getIcon } from "../../../shared/icons/icon-catalog";
import { getPriority } from "../../../shared/priorities";
import { projectPath } from "../../../routes";
import {
  useMyPriorities,
  type PriorityTaskRow,
} from "../hooks/useMyPriorities";

const columns: TableColumn<PriorityTaskRow>[] = [
  {
    key: "number",
    header: "#",
    headerClassName: "w-12",
    skeletonWidth: 20,
    render: (row) => (
      <span className="tabular-nums text-neutral-500 dark:text-neutral-400">
        {row.number}
      </span>
    ),
  },
  {
    key: "name",
    header: "Nombre",
    skeletonWidth: "70%",
    render: (row) => (
      <Link
        to={`${projectPath(row.projectId)}?tarea=${row.id}`}
        className="flex min-w-0 items-center gap-2 text-neutral-800 hover:underline dark:text-neutral-100"
      >
        <span className="truncate font-medium">{row.name}</span>
        <span className="shrink-0 text-neutral-400 dark:text-neutral-500">
          · {row.projectName}
        </span>
      </Link>
    ),
  },
  {
    key: "state",
    header: "Estado",
    headerClassName: "w-36",
    skeletonWidth: 80,
    render: (row) => (
      <span className="inline-flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
        <span
          className="inline-flex shrink-0"
          style={row.stateColor ? { color: row.stateColor } : undefined}
        >
          {createElement(getIcon(row.stateIcon), {
            className: "size-4",
            fill: true,
          })}
        </span>
        <span className="truncate">{row.stateName}</span>
      </span>
    ),
  },
  {
    key: "priority",
    header: "Prioridad",
    headerClassName: "w-32",
    skeletonWidth: 72,
    render: (row) => {
      const priority = getPriority(row.priority);
      return (
        <span
          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium ${priority.badgeClass}`}
        >
          <FlagIcon className="size-3.5 shrink-0" fill />
          {priority.label}
        </span>
      );
    },
  },
  {
    key: "age",
    header: "Antigüedad",
    headerClassName: "w-28",
    skeletonWidth: 56,
    render: (row) => (
      <span className="whitespace-nowrap tabular-nums text-neutral-500 dark:text-neutral-400">
        {row.age}
      </span>
    ),
  },
  {
    key: "dueDate",
    header: "Fecha límite",
    headerClassName: "w-32",
    skeletonWidth: 72,
    render: (row) => (
      <span
        className={`whitespace-nowrap tabular-nums ${
          row.overdue
            ? "text-red-600 dark:text-red-400"
            : "text-neutral-600 dark:text-neutral-300"
        }`}
      >
        {row.dueDate}
      </span>
    ),
  },
];

export default function MyPrioritiesPage() {
  const { tasks, isLoading } = useMyPriorities();

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <SectionHeader title="Prioridades" />
      <Table
        columns={columns}
        data={tasks}
        keyExtractor={(row) => row.id}
        isLoading={isLoading}
        emptyMessage="No tienes tareas con prioridad asignadas."
      />
    </div>
  );
}
