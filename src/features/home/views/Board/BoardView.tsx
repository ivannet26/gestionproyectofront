import { useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Button from "../../../../shared/components/Button/Button";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import ProjectToolbar from "../../shared/ProjectToolbar";
import TaskDialog from "../../shared/task-form/TaskDialog";
import TaskStatusConfiguration from "../../components/TaskStatusConfiguration/TaskStatusConfiguration";
import { getProject } from "../../../../core/services/projectService";
import type {
  Project,
  TaskActionKind,
  TaskDialogController,
} from "../../types";
import TaskGroupExpansionFilter from "../../components/filters/TaskGroupExpansionFilter";
import TaskGroupingFilter from "../../components/filters/TaskGroupingFilter";
import TaskSearchFilter from "../../components/filters/TaskSearchFilter";
import MyTasksToggle from "../../components/filters/MyTasksToggle";
import { useMyTasksFilter } from "../../hooks/useMyTasksFilter";
import { useTaskGrouping } from "../../hooks/useTaskGrouping";
import TaskBoard from "./components/TaskBoard";
import { useBoard } from "./hooks/useBoard";
import DotsIcon from "../../../../shared/icons/actions/DotsIcon";

interface BoardViewProps {
  project: Project;
  onProjectChange: Dispatch<SetStateAction<Project | null>>;
  initialCreate?: number;
  onCreateHandled?: () => void;
}

export default function BoardView({
  project,
  onProjectChange,
  initialCreate,
  onCreateHandled,
}: BoardViewProps) {
  const {
    tasks,
    acceptTask,
    catalogs,
    search,
    preferences,
    setPreferences,
    setSearch,
    setAction,
    changeState,
    patchTask,
    action,
    busy,
    saveTask,
    changeDependency,
    configuringStates,
    setConfiguringStates,
    configuredStates,
    refetch,
  } = useBoard(project, onProjectChange, initialCreate, onCreateHandled);

  const myTasks = useMyTasksFilter(tasks);
  const states = project.task_states?.states ?? [];
  const boardPreferences = useMemo(
    () => ({ ...preferences, separatePeople: true, separateLabels: true }),
    [preferences],
  );
  const { hierarchy, groups } = useTaskGrouping(
    myTasks.tasks,
    search,
    states,
    catalogs.priorities,
    boardPreferences,
  );

  const [expandedParents, setExpandedParents] = useState<Set<number>>(
    new Set(),
  );
  const parentIds = useMemo(
    () => new Set(hierarchy.children.keys()),
    [hierarchy.children],
  );
  const allExpanded =
    parentIds.size > 0 && [...parentIds].every((id) => expandedParents.has(id));

  const canConfigure = Boolean(project.permissions.manage);
  const canCreate = project.permissions.create_tasks;
  async function refreshProject() {
    const next = await getProject(project.id);
    onProjectChange(next);
    await refetch();
  }
  const dialog: TaskDialogController = {
    project,
    tasks,
    catalogs,
    action,
    busy,
    close: () => setAction(null),
    saveTask,
    changeState,
    changeDependency,
    configuredStates,
  };

  function handleAction(
    kind: TaskActionKind | "create",
    id: number,
    extra?: { stateCode?: string; estadoId?: number },
  ) {
    if (kind === "create") {
      setAction({
        kind: "create",
        stateCode: extra?.estadoId ? String(extra.estadoId) : extra?.stateCode,
      });
    } else {
      setAction({ kind, taskId: id });
    }
  }

  function toggleParent(id: number) {
    setExpandedParents((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <ProjectToolbar
        action={
          <div className="flex items-center gap-1.5">
            <MyTasksToggle
              user={myTasks.user}
              active={myTasks.mine}
              onToggle={myTasks.toggleMine}
            />
            <TaskSearchFilter
              mode="button"
              value={search}
              onChange={setSearch}
            />
            {canConfigure && (
              <button
                type="button"
                onClick={() => setConfiguringStates(true)}
                className="inline-flex cursor-pointer items-center justify-center rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                <DotsIcon className="size-4" />
              </button>
            )}
            {canCreate && (
              <Button
                type="button"
                size="xs"
                onClick={() => setAction({ kind: "create" })}
              >
                <PlusIcon className="size-4" />
                Tarea
              </Button>
            )}
          </div>
        }
      >
        <TaskGroupingFilter
          preferences={preferences}
          onChange={setPreferences}
        />
        <TaskGroupExpansionFilter
          expanded={allExpanded}
          disabled={parentIds.size === 0}
          onToggle={() =>
            setExpandedParents(allExpanded ? new Set() : new Set(parentIds))
          }
        />
      </ProjectToolbar>

      <TaskBoard
        project={project}
        tasks={myTasks.tasks}
        groups={groups}
        visibleIds={hierarchy.visible}
        searching={Boolean(search.trim())}
        preferences={preferences}
        catalogs={catalogs}
        expandedParents={expandedParents}
        onToggleParent={toggleParent}
        onAction={handleAction}
        onState={changeState}
        onPatch={patchTask}
      />

      <TaskDialog controller={dialog} onUpdated={acceptTask} />
      {configuringStates && (
        <TaskStatusConfiguration
          project={project}
          onConfigured={() => {
            void refreshProject();
          }}
          onClose={() => setConfiguringStates(false)}
        />
      )}
    </section>
  );
}
