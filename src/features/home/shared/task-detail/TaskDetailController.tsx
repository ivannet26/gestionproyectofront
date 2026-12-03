import { useEffect, useState } from "react";
import type { Task, TaskDialogController, TaskIdentity } from "../../types";
import TaskEditDialog from "../task-form/TaskEditDialog";
import TaskDetailModal from "./TaskDetailModal";
import type { TaskDetailModel } from "./TaskDetailModal";
import { useTaskDetail } from "./useTaskDetail";

export default function TaskDetailController({
  controller,
  taskId,
  onUpdated,
  gantt = false,
}: {
  controller: TaskDialogController;
  taskId: number;
  gantt?: boolean;
  onUpdated: (task: Task) => void;
}) {
  const [target, setTarget] = useState<TaskIdentity>({
    projectId: controller.project.id,
    taskId,
  });
  const detail = useTaskDetail(target, onUpdated, gantt);
  const [editing, setEditing] = useState(false);
  const close = controller.close;
  useEffect(()=>{
    function archived(event:Event) {
      const removed=(event as CustomEvent<TaskIdentity>).detail;
      if(removed.projectId===target.projectId && removed.taskId===target.taskId) close();
    }
    window.addEventListener("gm:task-archived",archived);
    return ()=>window.removeEventListener("gm:task-archived",archived);
  },[close,target]);
  const model: TaskDetailModel = {
    ...detail,
    gantt,
    target,
    project: controller.project,
    catalogs: controller.catalogs,
    onNavigate: setTarget,
    onEdit: () => setEditing(true),
    onClose: controller.close,
  };
  if (editing && detail.task?.permissions.edit) {
    return <TaskEditDialog key={detail.task.id} controller={controller} task={detail.task}
      onUpdated={detail.acceptTask} onClose={() => setEditing(false)} />;
  }
  return <TaskDetailModal model={model} />;
}
