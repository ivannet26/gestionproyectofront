import TaskAssigneeCell from "./columns/TaskAssigneeCell";
import TaskDueDateCell from "./columns/TaskDueDateCell";
import TaskNameCell from "./columns/TaskNameCell";
import TaskPriorityCell from "./columns/TaskPriorityCell";
import TaskStartDateCell from "./columns/TaskStartDateCell";
import TaskStateCell from "./columns/TaskStateCell";
import type {
  TaskFieldView,
  TaskRowActions,
  TaskRowData,
  TaskRowModel,
} from "./types";

export default function TaskRow({
  row,
  data,
  actions,
}: {
  row: TaskRowModel;
  data: TaskRowData;
  actions: TaskRowActions;
}) {
  const { task } = row;
  const view: TaskFieldView = {
    task,
    parent: row.parent,
    project: data.project,
    catalogs: data.catalogs,
    ...data.changes,
  };

  return (
    <tr
      data-task-id={task.id}
      tabIndex={0}
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("button, a, input, select, textarea")
        )
          return;
        actions.onOpen();
      }}
      className="group h-9 border-b border-neutral-200 dark:border-neutral-800 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900"
    >
      <TaskNameCell
        row={row}
        projectName={data.project.name}
        onToggle={actions.onToggle}
        onOpen={actions.onOpen}
      />
      <TaskAssigneeCell view={view} />
      <TaskStartDateCell view={view} />
      <TaskDueDateCell view={view} />
      <TaskPriorityCell view={view} />
      <TaskStateCell view={view} />
    </tr>
  );
}
