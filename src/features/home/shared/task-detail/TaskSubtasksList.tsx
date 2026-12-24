import { useState } from "react";
import PriorityBadge from "../../../../shared/components/PriorityBadge/PriorityBadge";
import TaskStateBadge from "../../../../shared/components/TaskStateBadge/TaskStateBadge";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import ChevronIcon from "../../../../shared/icons/nav/ChevronIcon";
import type { Project, ProjectCatalogs, Task, TaskIdentity } from "../../types";
import { themeColor } from "../../utils/themePresentation";
import QuickTaskRow from "../QuickTaskRow/QuickTaskRow";

interface TaskSubtasksListProps {
  tasks: Task[];
  summary: { completed: number; total: number };
  projectId: number;
  project: Project;
  catalogs: ProjectCatalogs;
  parent: Task;
  onNavigate: (target: TaskIdentity) => void;
  onSubtaskCreated: (task: Task) => void;
}

export default function TaskSubtasksList({
  tasks,
  summary,
  projectId,
  project,
  catalogs,
  parent,
  onNavigate,
  onSubtaskCreated,
}: TaskSubtasksListProps) {
  const [expanded, setExpanded] = useState(true);
  const [adding, setAdding] = useState(false);
  const pending = summary.total - summary.completed;
  const parentState =
    project.task_states.states.find(
      (state) =>
        (parent.estado_id != null && state.id === parent.estado_id) ||
        state.code === parent.state_code ||
        state.name === parent.state_name,
    ) ??
    (parent.state_name
      ? {
          id: parent.estado_id ?? undefined,
          code: parent.state_code,
          name: parent.state_name,
          category: parent.state_category,
          color: parent.state_color,
          tema_id: parent.state_tema_id,
          tema: parent.state_tema,
        }
      : undefined);

  return (
    <section className="flex flex-col gap-3 pt-1">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-1.5 text-sm font-medium text-neutral-700 hover:text-neutral-800 dark:text-neutral-300 dark:hover:text-neutral-100"
        >
          <ChevronIcon
            fill
            className={`size-3.5 text-neutral-400 dark:text-neutral-500 ${expanded ? "" : "-rotate-90"}`}
          />
          <span>Añadir subtarea</span>
        </button>

        {summary.total > 0 && (
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {pending} sin resolver
          </span>
        )}
      </div>

      {expanded && (
        <div className="flex flex-col gap-0.5">
          {tasks.map((item) => {
            const StateIcon = getIcon(item.state_tema?.icono);
            const stateColor = item.state_tema?.color ?? item.state_color;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate({ projectId, taskId: item.id })}
                className="flex w-full items-center justify-between gap-4 rounded-lg py-2 pl-4 pr-2 text-left text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800/60"
              >
                <span className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span
                    className="shrink-0"
                    style={{ color: themeColor(stateColor) ?? "#737373" }}
                    title={item.state_name}
                  >
                    <StateIcon className="size-4" fill />
                  </span>
                  <span className="truncate text-neutral-700 dark:text-neutral-200">
                    {item.name}
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-4">
                  <PriorityBadge priority={item.priority} />
                  {item.state_name && (
                    <TaskStateBadge
                      name={item.state_name}
                      icon={item.state_tema?.icono}
                      color={stateColor}
                    />
                  )}
                </span>
              </button>
            );
          })}

          {adding ? (
            <QuickTaskRow
              project={project}
              catalogs={catalogs}
              parent={parent}
              state={parentState}
              onCreated={(created) => {
                onSubtaskCreated(created);
                setAdding(false);
              }}
              onClose={() => setAdding(false)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="flex items-center gap-2 rounded-lg py-1.5 pl-4 pr-2 text-xs text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              <PlusIcon className="size-3.5" fill />
              <span>Añadir subtarea</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}

