import { useEffect, useState } from "react";
import type { Task, TaskDialogController, TaskIdentity } from "../../types";
import TaskDetailModal from "./TaskDetailModal";
import { useTaskDetail } from "./useTaskDetail";

type TaskDetailControllerProps = {
  controller: Pick<TaskDialogController, "project" | "catalogs" | "close">;
  taskId: number;
  gantt?: boolean;
  onUpdated?: (task: Task) => void;
};

export default function TaskDetailController({
  controller,
  taskId,
  onUpdated,
  gantt = false,
}: TaskDetailControllerProps) {
  const [target, setTarget] = useState<TaskIdentity>({
    projectId: controller.project.id,
    taskId,
  });
  const detail = useTaskDetail(target, onUpdated, gantt);
  const close = controller.close;

  useEffect(() => {
    function archived(event: Event) {
      const removed = (event as CustomEvent<TaskIdentity>).detail;
      if (
        removed.projectId === target.projectId &&
        removed.taskId === target.taskId
      ) {
        close();
      }
    }
    window.addEventListener("gm:task-archived", archived);
    return () => window.removeEventListener("gm:task-archived", archived);
  }, [close, target]);

  return (
    <TaskDetailModal
      model={{
        ...detail,
        gantt,
        target,
        project: controller.project,
        catalogs: controller.catalogs,
        onNavigate: setTarget,
        onClose: controller.close,
      }}
    />
  );
}
