import Skeleton from "../../../../shared/components/Skeleton/Skeleton";
import type { MyTaskRow } from "../../types";
import TaskPanel from "../TaskPanel/TaskPanel";
import TaskListRow from "./TaskListRow";

const SKELETON_ROWS = Array.from({ length: 5 }, (_, index) => index);

interface TaskListProps {
  title: string;
  to: string;
  tasks: MyTaskRow[];
  loading: boolean;
  date: "dueDate" | "updatedAt";
  showPriority?: boolean;
  onOpen: (task: MyTaskRow) => void;
}

export default function TaskList({
  title,
  to,
  tasks,
  loading,
  date,
  showPriority = false,
  onOpen,
}: TaskListProps) {
  return (
    <TaskPanel title={title} to={to} loading={loading}>
      {loading ? (
        <ul className="flex flex-col gap-1">
          {SKELETON_ROWS.map((row) => (
            <li key={row} className="flex items-center gap-2 px-2 py-1.5">
              <Skeleton className="size-4 shrink-0 rounded-full" />
              <Skeleton className="h-2.5 w-3/5" />
              <Skeleton className="ml-auto h-2.5 w-1/4" />
            </li>
          ))}
        </ul>
      ) : tasks.length === 0 ? (
        <p className="py-6 text-center text-xs text-neutral-400 dark:text-neutral-500">
          Sin tareas
        </p>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {tasks.map((task) => (
            <TaskListRow
              key={task.id}
              task={task}
              date={date}
              showPriority={showPriority}
              onOpen={onOpen}
            />
          ))}
        </ul>
      )}
    </TaskPanel>
  );
}
