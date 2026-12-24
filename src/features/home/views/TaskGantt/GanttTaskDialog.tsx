import type { Project } from "../../types";
import type { useTaskView } from "../../hooks/useTaskView";
import TaskForm from "../../shared/TaskForm/TaskForm";
export default function GanttTaskDialog({
  project,
  view,
}: {
  project: Project;
  view: ReturnType<typeof useTaskView>;
}) {
  if (view.action?.kind === "create") {
    return (
      <TaskForm
        project={project}
        catalogs={view.catalogs}
        initialState={view.action.stateCode}
        onSubmit={view.saveTask}
        onConfigured={view.configuredStates}
        onClose={() => view.setAction(null)}
      />
    );
  }

  if (view.action?.kind === "child") {
    const childTaskId = view.action.taskId;
    const parent = view.tasks.find((item) => item.id === childTaskId);
    return (
      <TaskForm
        project={project}
        catalogs={view.catalogs}
        parent={parent}
        onSubmit={view.saveTask}
        onConfigured={view.configuredStates}
        onClose={() => view.setAction(null)}
      />
    );
  }

  return null;
}
