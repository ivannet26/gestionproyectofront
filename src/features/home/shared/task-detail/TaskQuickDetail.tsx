import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useProject } from "../../hooks/useProject";
import { useProjectCatalogs } from "../../hooks/useProjectCatalogs";
import ProjectTaskWorkspace from "../../components/ProjectTaskWorkspace";
import Skeleton from "../../../../shared/components/Skeleton/Skeleton";
import TaskDetailModal from "./TaskDetailModal";
import { useTaskDetail } from "./useTaskDetail";
import type { TaskIdentity } from "../../types";

type Props = {
  projectId: number;
  taskId: number;
  onClose: () => void;
};

export default function TaskQuickDetail({ projectId, taskId, onClose }: Props) {
  return (
    <ProjectTaskWorkspace projectId={projectId}>
      <Content projectId={projectId} taskId={taskId} onClose={onClose} />
    </ProjectTaskWorkspace>
  );
}

function Content({ projectId, taskId, onClose }: Props) {
  const { project } = useProject(projectId);
  const { catalogs } = useProjectCatalogs();
  const queryClient = useQueryClient();
  const [target, setTarget] = useState<TaskIdentity>({ projectId, taskId });
  const detail = useTaskDetail(target, () => {
    void queryClient.invalidateQueries({ queryKey: ["my-tasks"] });
    void queryClient.invalidateQueries({ queryKey: ["my-work"] });
    void queryClient.invalidateQueries({ queryKey: ["my-work-summary"] });
    void queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
  });
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    function archived(event: Event) {
      const removed = (event as CustomEvent<TaskIdentity>).detail;
      if (removed.projectId === target.projectId && removed.taskId === target.taskId) {
        closeRef.current();
      }
    }
    window.addEventListener("gm:task-archived", archived);
    return () => window.removeEventListener("gm:task-archived", archived);
  }, [target]);

  const model = useMemo(
    () =>
      project
        ? {
            ...detail,
            target,
            project,
            catalogs,
            onNavigate: setTarget,
            onClose,
          }
        : null,
    [detail, target, project, catalogs, onClose],
  );

  if (!model || !detail.task) return <LoadingModal onClose={onClose} />;

  return <TaskDetailModal model={model} />;
}

function LoadingModal({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <div
      className="bg-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <dialog
        ref={dialog}
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
        className="m-auto flex h-[760px] max-h-[calc(100dvh-2rem)] w-[1280px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white p-0 text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="size-7 rounded-full" />
        </div>
        <div className="flex min-h-0 flex-1 divide-x divide-neutral-200 dark:divide-neutral-800">
          <div className="flex-3 min-w-0 space-y-4 p-6">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </div>
          <div className="flex-2 min-w-0 p-6">
            <Skeleton className="h-5 w-24" />
            <div className="mt-4 space-y-3">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
