import { Link } from "react-router";
import Table from "../../../../shared/components/Table/Table";
import SlashIcon from "../../../../shared/icons/nav/SlashIcon";
import SectionHeader from "../../../layout/SectionHeader/SectionHeader";
import TaskQuickDetail from "../../../home/shared/task-detail/TaskQuickDetail";
import { useMyWorkOption } from "../../hooks/useMyWorkOption";
import type { MyWorkOptionKey } from "../../types";
import { buildOptionColumns } from "./columns";

export default function MyTasksOptionView({
  option,
}: {
  option: MyWorkOptionKey;
}) {
  const {
    title,
    emptyMessage,
    showUpdatedAt,
    tasks,
    isLoading,
    selectedTask,
    openTask,
    closeTask,
  } = useMyWorkOption(option);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <SectionHeader
        title={
          <nav className="flex min-w-0 items-center gap-1">
            <Link
              to="/mis-tareas"
              className="rounded-lg p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Mis tareas
            </Link>
            <SlashIcon className="size-4 shrink-0 text-neutral-400" />
            <span className="truncate">{title}</span>
          </nav>
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <Table
          variant="minimal"
          columns={buildOptionColumns(showUpdatedAt, openTask)}
          data={tasks}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          emptyMessage={emptyMessage}
        />
      </div>
      {selectedTask && (
        <TaskQuickDetail
          projectId={selectedTask.projectId}
          taskId={selectedTask.taskId}
          onClose={closeTask}
        />
      )}
    </div>
  );
}
