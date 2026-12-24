import { useState, type MouseEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import Skeleton from "../../../../shared/components/Skeleton/Skeleton";
import PriorityBadge from "../../../../shared/components/PriorityBadge/PriorityBadge";
import TaskStateBadge from "../../../../shared/components/TaskStateBadge/TaskStateBadge";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import TaskQuickDetail from "../../shared/task-detail/TaskQuickDetail";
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
  to,
  loading,
  children,
}: {
  title: string;
  to: string;
  loading: boolean;
  children: ReactNode;
}) {
  const navigate = useNavigate();

  function handleClick(event: MouseEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) return;
    navigate(to);
  }

  return (
    <section
      aria-busy={loading || undefined}
      onClick={handleClick}
      className="flex min-h-80 cursor-pointer flex-col rounded-xl border border-neutral-200 bg-white p-4 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link
          to={to}
          className="text-sm font-medium text-neutral-700  dark:text-neutral-200"
        >
          {title}
        </Link>
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="py-6 text-center text-xs text-neutral-400 dark:text-neutral-500">
      {children}
    </p>
  );
}

function TaskList({
  title,
  to,
  tasks,
  loading,
  date,
  showPriority = false,
  onOpen,
}: {
  title: string;
  to: string;
  tasks: MyTaskRow[];
  loading: boolean;
  date: "dueDate" | "updatedAt";
  showPriority?: boolean;
  onOpen: (task: MyTaskRow) => void;
}) {
  return (
    <Panel title={title} to={to} loading={loading}>
      {loading ? (
        <ul className="flex flex-col gap-1">
          {Array.from({ length: 5 }, (_, index) => (
            <li key={index} className="flex items-center gap-2 px-2 py-1.5">
              <Skeleton className="size-4 shrink-0 rounded-full" />
              <Skeleton className="h-2.5 w-[55%]" />
              <Skeleton className="ml-auto h-2.5 w-1/4" />
            </li>
          ))}
        </ul>
      ) : tasks.length === 0 ? (
        <Empty>Sin tareas</Empty>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {tasks.map((task) => {
            const Icon = getIcon(task.icon);
            return (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => onOpen(task)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800/60"
                >
                  {showPriority ? (
                    <span className="shrink-0">
                      <PriorityBadge priority={task.priority} />
                    </span>
                  ) : (
                    <Icon
                      className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500"
                      fill
                    />
                  )}
                  <span className="min-w-0 truncate text-xs text-neutral-700 dark:text-neutral-200">
                    {task.name}
                  </span>
                  <span className="max-w-32 min-w-0 shrink-0 truncate text-xs text-neutral-500 dark:text-neutral-400">
                    {task.project}
                  </span>
                  <span className="ml-auto shrink-0 text-xs  text-neutral-400 dark:text-neutral-500">
                    {formatDate(task[date])}
                  </span>
                </button>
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
  to,
  tasks,
  loading,
  onOpen,
}: {
  title: string;
  to: string;
  tasks: MyTaskRow[];
  loading: boolean;
  onOpen: (task: MyTaskRow) => void;
}) {
  return (
    <Panel title={title} to={to} loading={loading}>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-left text-xs">
          <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
            <tr>
              <th className="px-3 py-2">Tarea</th>
              <th className="w-28 px-3 py-2">Proyecto</th>
              <th className="w-28 px-3 py-2">Estado</th>
              <th className="w-20 px-3 py-2">Vence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {loading ? (
              Array.from({ length: 5 }, (_, row) => (
                <tr key={row}>
                  {Array.from({ length: 4 }, (_, cell) => (
                    <td key={cell} className="px-3 py-2">
                      <Skeleton
                        className={`h-2.5 ${cell === 0 ? "w-4/5" : "w-3/5"}`}
                      />
                    </td>
                  ))}
                </tr>
              ))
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
              tasks.map((task) => (
                <tr
                  key={task.id}
                  className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40"
                >
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => onOpen(task)}
                      className="block min-w-0 truncate text-left text-neutral-700 dark:text-neutral-200"
                    >
                      {task.name}
                    </button>
                  </td>
                  <td className="truncate px-3 py-2 text-neutral-500 dark:text-neutral-400">
                    {task.project}
                  </td>
                  <td className="px-3 py-2">
                    <TaskStateBadge
                      name={task.state}
                      icon={task.icon}
                      color={task.stateColor}
                    />
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-2  ${
                      task.overdue
                        ? "text-red-600 dark:text-red-400"
                        : "text-neutral-400 dark:text-neutral-500"
                    }`}
                  >
                    {formatDate(task.dueDate)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

type SelectedTask = { projectId: number; taskId: number };

export default function MyTasksPanels() {
  const { priorities, assigned, recent, todayOverdue } = useMyTasksPanels();
  const [selected, setSelected] = useState<SelectedTask | null>(null);
  const onOpen = (task: MyTaskRow) =>
    setSelected({ projectId: task.projectId, taskId: task.id });

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TaskList
        title="Prioridades"
        to="/mis-tareas/prioridades"
        tasks={priorities.tasks}
        loading={priorities.loading}
        date="dueDate"
        showPriority
        onOpen={onOpen}
      />
      <TaskTable
        title="Asignados para m?"
        to="/mis-tareas/asignados-para-mi"
        tasks={assigned.tasks}
        loading={assigned.loading}
        onOpen={onOpen}
      />
      <TaskList
        title="Recientes"
        to="/mis-tareas/recientes"
        tasks={recent.tasks}
        loading={recent.loading}
        date="updatedAt"
        onOpen={onOpen}
      />
      <TaskTable
        title="Hoy con retraso"
        to="/mis-tareas/hoy-con-retraso"
        tasks={todayOverdue.tasks}
        loading={todayOverdue.loading}
        onOpen={onOpen}
      />
      {selected && (
        <TaskQuickDetail
          projectId={selected.projectId}
          taskId={selected.taskId}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
