import { useEffect, useRef, useState } from "react";
import TaskActivityFeed from "./TaskActivityFeed";
import TaskHeader from "./TaskHeader";
import TaskPropertiesGrid from "./TaskPropertiesGrid";
import TaskRelations from "./TaskRelations";
import TaskSubtasksList from "./TaskSubtasksList";
import TaskTitle from "./TaskTitle";
import type { useTaskDetail } from "./useTaskDetail";
import type { Project, ProjectCatalogs, TaskIdentity } from "../../types";

export type TaskDetailModel = ReturnType<typeof useTaskDetail> & {
  target: TaskIdentity;
  gantt?: boolean;
  project: Project;
  catalogs: ProjectCatalogs;
  onNavigate: (target: TaskIdentity) => void;
  onClose: () => void;
};

export default function TaskDetailModal({ model }: { model: TaskDetailModel }) {
  const {
    target,
    project,
    catalogs,
    task,
    parent,
    subtasks,
    subtasksSummary,
    activities,
    patchTask,
    onSubtaskCreated,
    onPatch,
    onState,
    onNavigate,
    onClose,
  } = model;

  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<{ id: number; value: string } | null>(
    null,
  );
  const description =
    draft && draft.id === task?.id ? draft.value : (task?.description ?? "");

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus();
      }
    };
  }, []);

  async function handleDescriptionBlur() {
    const trimmed = description.trim();
    if (trimmed !== (task?.description ?? "").trim()) {
      try {
        await patchTask({ description: trimmed });
        setDraft((current) => (current?.id === task?.id ? null : current));
      } catch {
        // The hook reports the error and preserves the draft.
      }
    }
  }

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
        className="m-auto flex h-180 max-h-[calc(100dvh-2rem)] w-6xl max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white p-0 text-neutral-800 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
      >
        <TaskHeader
          areaName={project.areas?.[0]?.name}
          projectName={project.name}
          parentName={parent?.name}
          onNavigateParent={() =>
            parent &&
            onNavigate({ projectId: target.projectId, taskId: parent.id })
          }
          onClose={onClose}
        />

        {task && (
          <div className="flex min-h-0 flex-1 divide-x divide-neutral-200 overflow-hidden dark:divide-neutral-800 max-md:flex-col max-md:divide-x-0 max-md:divide-y">
            <div
              key={target.taskId}
              className="flex-3 min-w-0 space-y-4 overflow-y-auto px-8 py-6"
            >
              <TaskTitle
                task={task}
                subtasksCount={subtasksSummary.total}
                onPatch={patchTask}
              />

              <TaskPropertiesGrid
                task={task}
                parent={parent ?? undefined}
                project={project}
                catalogs={catalogs}
                onPatch={onPatch}
                onState={onState}
              />

              <textarea
                rows={4}
                readOnly={!task.permissions.edit || model.busy}
                value={description}
                onChange={(e) =>
                  setDraft({ id: task.id, value: e.target.value })
                }
                onBlur={handleDescriptionBlur}
                placeholder="Añade una descripción (opcional)…"
                className="w-full resize-none rounded-lg border border-neutral-200 bg-transparent px-2 py-2 text-sm text-neutral-700 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:text-neutral-100 dark:focus:border-neutral-700"
              />

              <TaskSubtasksList
                tasks={subtasks}
                summary={subtasksSummary}
                projectId={target.projectId}
                project={project}
                catalogs={catalogs}
                parent={task}
                onNavigate={onNavigate}
                onSubtaskCreated={onSubtaskCreated}
              />

              {model.moreChildren && (
                <button
                  type="button"
                  disabled={model.loadingChildren}
                  className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
                  onClick={() => void model.loadChildren()}
                >
                  Cargar más subtareas
                </button>
              )}

              {model.gantt && (
                <TaskRelations
                  target={target}
                  task={task}
                  page={model.relations.value}
                  loading={model.relations.loading}
                  error={model.relations.error}
                  retry={model.relations.refresh}
                  moreBusy={model.relations.moreBusy}
                  loadMore={model.relations.loadMore}
                  onChanged={model.relationsChanged}
                  onNavigate={onNavigate}
                />
              )}
            </div>

            <div className="flex-2 flex min-w-0 flex-col max-md:max-h-72">
              <TaskActivityFeed activities={activities} />
              {model.moreActivity && (
                <div className="border-t border-neutral-200 p-3 dark:border-neutral-800">
                  <button
                    type="button"
                    disabled={model.loadingActivity}
                    className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
                    onClick={() => void model.loadActivity()}
                  >
                    Cargar más actividad
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
