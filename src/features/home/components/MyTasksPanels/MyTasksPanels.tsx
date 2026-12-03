import type { ReactNode } from "react";
import { Link } from "react-router";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import { projectPath } from "../../../../routes";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import { useMyTasksPanels, type MyTaskRow } from "../../hooks/useMyTasksPanels";

const dateFormat = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
});

function formatDate(value: string) {
  return value ? dateFormat.format(new Date(`${value}T00:00:00`)) : "—";
}

function Panel({
  title,
  loading,
  children,
}: {
  title: string;
  loading: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      aria-busy={loading || undefined}
      className="flex min-h-80 flex-col rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <h2 className="mb-3 text-sm text-neutral-700 dark:text-neutral-200">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="py-6 text-center text-xs text-neutral-400 dark:text-neutral-500"
    >
      {children}
    </p>
  );
}

function TaskList({
  title,
  tasks,
  loading,
  date,
}: {
  title: string;
  tasks: MyTaskRow[];
  loading: boolean;
  date: "dueDate" | "updatedAt";
}) {
  return (
    <Panel title={title} loading={loading}>
      {loading ? (
        <SkeletonTheme
          baseColor="var(--skeleton-base)"
          highlightColor="var(--skeleton-highlight)"
          enableAnimation={false}
        >
          <ul className="flex flex-col gap-1">
            {Array.from({ length: 5 }, (_, index) => (
              <li key={index} className="flex items-center gap-2 px-2 py-1.5">
                <Skeleton circle width={16} height={16} />
                <Skeleton width="55%" height={10} />
                <Skeleton width="25%" height={10} className="ml-auto" />
              </li>
            ))}
          </ul>
        </SkeletonTheme>
      ) : tasks.length === 0 ? (
        <Empty>Sin tareas</Empty>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {tasks.map((task) => {
            const Icon = getIcon(task.icon);
            return (
              <li key={task.id} data-task-id={task.id} data-project-id={task.projectId}>
                <Link
                  to={`${projectPath(task.projectId)}?tarea=${task.id}`}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800/60"
                >
                  <Icon
                    className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500"
                    fill
                  />
                  <span className="min-w-0 truncate text-xs text-neutral-700 dark:text-neutral-200">
                    {task.name}
                  </span>
                  <span className="max-w-32 min-w-0 shrink-0 truncate text-xs text-neutral-500 dark:text-neutral-400">
                    {task.project}
                  </span>
                  <span className="ml-auto shrink-0 text-xs tabular-nums text-neutral-400 dark:text-neutral-500">
                    {formatDate(task[date])}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

function TaskTable({
  title,
  tasks,
  loading,
}: {
  title: string;
  tasks: MyTaskRow[];
  loading: boolean;
}) {
  return (
    <Panel title={title} loading={loading}>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-left text-xs">
          <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
            <tr>
              <th className="px-3 py-2">Tarea</th>
              <th className="w-28 px-3 py-2">Proyecto</th>
              <th className="w-24 px-3 py-2">Estado</th>
              <th className="w-20 px-3 py-2">Vence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {loading ? (
              <SkeletonTheme
                baseColor="var(--skeleton-base)"
                highlightColor="var(--skeleton-highlight)"
                enableAnimation={false}
              >
                {Array.from({ length: 5 }, (_, row) => (
                  <tr key={row}>
                    {Array.from({ length: 4 }, (_, cell) => (
                      <td key={cell} className="px-3 py-2">
                        <Skeleton
                          width={cell === 0 ? "80%" : "60%"}
                          height={10}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </SkeletonTheme>
            ) : tasks.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-6 text-center text-xs text-neutral-400 dark:text-neutral-500"
                >
                  Sin tareas
                </td>
              </tr>
            ) : (
              tasks.map((task) => {
                const Icon = getIcon(task.icon);
                return (
                  <tr
                    key={task.id} data-task-id={task.id} data-project-id={task.projectId}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40"
                  >
                    <td className="px-3 py-2">
                      <Link
                        to={`${projectPath(task.projectId)}?tarea=${task.id}`}
                        className="flex min-w-0 items-center gap-2"
                      >
                        <Icon
                          className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500"
                          fill
                        />
                        <span className="min-w-0 truncate text-neutral-700  dark:text-neutral-200">
                          {task.name}
                        </span>
                      </Link>
                    </td>
                    <td className="truncate px-3 py-2 text-neutral-500 dark:text-neutral-400">
                      {task.project}
                    </td>
                    <td className="truncate px-3 py-2 text-neutral-500 dark:text-neutral-400">
                      {task.state}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums text-neutral-400 dark:text-neutral-500">
                      {formatDate(task.dueDate)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export default function MyTasksPanels() {
  const { recent, overdue, today, assigned } = useMyTasksPanels();

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TaskList
        title="Recientes"
        tasks={recent.tasks}
        loading={recent.loading}
        date="updatedAt"
      />
      <TaskList
        title="Con retraso"
        tasks={overdue.tasks}
        loading={overdue.loading}
        date="dueDate"
      />
      <TaskTable title="Para hoy" tasks={today.tasks} loading={today.loading} />
      <TaskTable
        title="Asignadas a mí"
        tasks={assigned.tasks}
        loading={assigned.loading}
      />
    </div>
  );
}
