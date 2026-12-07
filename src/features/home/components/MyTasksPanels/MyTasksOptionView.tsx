import { Link } from "react-router";
import SectionHeader from "../../../layout/SectionHeader/SectionHeader";
import Table, {
  type TableColumn,
} from "../../../../shared/components/Table/Table";
import PriorityBadge from "../../../../shared/components/PriorityBadge/PriorityBadge";
import TaskStateBadge from "../../../../shared/components/TaskStateBadge/TaskStateBadge";
import { projectPath } from "../../../../routes";
import {
  useMyWorkOption,
  type MyWorkOptionKey,
  type MyWorkTaskRow,
} from "../../hooks/useMyWorkOption";

function buildColumns(showUpdatedAt: boolean): TableColumn<MyWorkTaskRow>[] {
  const columns: TableColumn<MyWorkTaskRow>[] = [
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
          className="flex min-w-0 items-center gap-2 text-neutral-800  dark:text-neutral-100"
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
      headerClassName: "w-40",
      skeletonWidth: 80,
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
      skeletonWidth: 72,
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
  ];

  if (showUpdatedAt) {
    columns.push({
      key: "updatedAt",
      header: "Actualizado",
      headerClassName: "w-32",
      skeletonWidth: 72,
      render: (row) => (
        <span className="whitespace-nowrap tabular-nums text-neutral-500 dark:text-neutral-400">
          {row.updatedAt}
        </span>
      ),
    });
  }

  columns.push({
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
  });

  return columns;
}

export default function MyTasksOptionView({
  option,
}: {
  option: MyWorkOptionKey;
}) {
  const { title, emptyMessage, showUpdatedAt, tasks, isLoading } =
    useMyWorkOption(option);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <SectionHeader title={title} />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Table
          columns={buildColumns(showUpdatedAt)}
          data={tasks}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          emptyMessage={emptyMessage}
        />
      </div>
    </div>
  );
}
