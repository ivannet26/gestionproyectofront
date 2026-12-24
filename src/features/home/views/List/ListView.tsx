import type { Dispatch, ReactNode, SetStateAction } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Button from "../../../../shared/components/Button/Button";
import EmptyState from "../../../../shared/states/EmptyState/EmptyState";
import EmptyProjectIcon from "../../../../shared/icons/illustrations/EmptyProjectIcon";
import ChevronDownIcon from "../../../../shared/icons/nav/ChevronIcon";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import ProjectToolbar from "../../shared/ProjectToolbar";
import TaskForm from "../../shared/TaskForm/TaskForm";
import TaskDetailController from "../../shared/task-detail/TaskDetailController";
import StatusConfigModal from "../../components/StatusConfigModal/StatusConfigModal";
import type {
  Project,
  ProyectoEstado,
  ProjectTaskState,
  Task,
  TaskActionKind,
  TaskDialogController,
  TaskListGroup,
} from "../../types";
import TaskExpansionFilter from "../../components/filters/TaskExpansionFilter";
import TaskGroupingFilter from "../../components/filters/TaskGroupingFilter";
import TaskSearchFilter from "../../components/filters/TaskSearchFilter";
import MyTasksToggle from "../../components/filters/MyTasksToggle";
import QuickTaskRow from "../../shared/QuickTaskRow/QuickTaskRow";
import TaskGroupLabel from "./components/TaskGroupLabel";
import TaskTableSkeleton from "./components/TaskTableSkeleton";
import TaskRow from "./components/TaskTable/TaskRow";
import TaskTable, { TaskTableHeader } from "./components/TaskTable/TaskTable";
import type { TaskChanges, TaskRowModel } from "./components/TaskTable/types";
import { useTaskTableColumns } from "./components/TaskTable/useTaskTableColumns";
import { useList } from "./hooks/useList";
import { getProject } from "../../../../core/services/projectService";
import { useMyTasksFilter } from "../../hooks/useMyTasksFilter";
import { useTaskGrouping } from "../../hooks/useTaskGrouping";
import CirclePlusIcon from "../../../../shared/icons/CirclePlusIcon";
import DotsIcon from "../../../../shared/icons/actions/DotsIcon";
import { normalizeStateName } from "../../../../utils/stateName";

interface TaskGroupBadgeState {
  nombre: string;
  icono?: string | null;
  color?: string | null;
}

function groupBadgeState(
  group: TaskListGroup,
  projectEstados: ProyectoEstado[],
  legacyStates?: ProjectTaskState[],
): TaskGroupBadgeState | undefined {
  if (!group.stateCode) return undefined;
  const code = group.stateCode;
  const modern = projectEstados.find(
    (state) =>
      String(state.id) === code ||
      normalizeStateName(state.nombre) === normalizeStateName(code),
  );
  if (modern) {
    return {
      nombre: modern.nombre,
      icono: modern.icono,
      color: modern.color,
    };
  }
  const legacy = (legacyStates ?? []).find(
    (state) =>
      state.code === code ||
      normalizeStateName(state.name) === normalizeStateName(code),
  );
  return legacy
    ? {
        nombre: legacy.name,
        icono: legacy.tema?.icono,
        color: legacy.tema?.color ?? legacy.color,
      }
    : undefined;
}

interface ListViewProps {
  project: Project;
  onProjectChange: Dispatch<SetStateAction<Project | null>>;
  initialCreate?: number;
  onCreateHandled?: () => void;
  initialTaskId?: number;
}

export default function ListView({
  project,
  onProjectChange,
  initialCreate,
  onCreateHandled,
  initialTaskId,
}: ListViewProps) {
  const {
    tasks,
    loading,
    catalogs,
    search,
    preferences,
    setAction,
    acceptTask,
    patchTask,
    changeState,
    action,
    busy,
    saveTask,
    changeDependency,
    configuringStates,
    setConfiguringStates,
    configuredStates,
    refetch,
    setSearch,
    setPreferences,
  } = useList(
    project,
    onProjectChange,
    initialCreate,
    onCreateHandled,
    initialTaskId,
  );

  const { widths, startResize } = useTaskTableColumns();
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [collapsedContext, setCollapsedContext] = useState<Set<string>>(
    new Set(),
  );
  const [draftGroup, setDraftGroup] = useState<string | null>(null);
  const pendingQuickTask = useRef(false);
  const listActive = useRef(false);

  useEffect(() => {
    listActive.current = true;
    return () => {
      listActive.current = false;
    };
  }, []);

  const listId = useId();
  const region = useRef<HTMLDivElement>(null);
  const byId = useMemo(
    () => new Map(tasks.map((task) => [task.id, task])),
    [tasks],
  );

  const myTasks = useMyTasksFilter(tasks);

  const states = project.task_states?.states;
  const projectEstados = useMemo(
    () =>
      [...(project.estados ?? [])].sort(
        (a, b) => a.orden - b.orden || a.id - b.id,
      ),
    [project.estados],
  );
  const { hierarchy, groups } = useTaskGrouping(
    myTasks.tasks,
    search,
    states ?? [],
    catalogs.priorities,
    preferences,
  );

  const visibleGroups = useMemo(
    () => groups.filter((group) => group.members.size > 0),
    [groups],
  );
  const parentKeys = useMemo(() => {
    const ids = new Set<number>();
    const contexts = new Set<string>();
    for (const group of visibleGroups) {
      for (const id of group.visible) {
        const children = (hierarchy.children.get(id) ?? []).filter((child) =>
          group.visible.has(child.id),
        );
        if (children.length === 0) continue;
        if (group.members.has(id)) ids.add(id);
        else contexts.add(`${group.key}:${id}`);
      }
    }
    return { ids, contexts };
  }, [visibleGroups, hierarchy]);
  const hasParents = parentKeys.ids.size > 0 || parentKeys.contexts.size > 0;
  const allExpanded =
    hasParents &&
    [...parentKeys.ids].every((id) => expanded.has(id)) &&
    [...parentKeys.contexts].every((key) => !collapsedContext.has(key));

  const changes: TaskChanges = { onPatch: patchTask, onState: changeState };
  const canConfigure =
    project.permissions.manage && (project.task_states?.can_configure ?? false);
  const canCreate = project.permissions.create_tasks;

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

  const canCreateIn = (code: string) =>
    project.permissions.create_tasks &&
    (projectEstados.length > 0
      ? projectEstados.some(
          (estado) => String(estado.id) === code || estado.nombre === code,
        ) &&
        (project.permissions.manage ||
          projectEstados.some(
            (estado) =>
              (String(estado.id) === code || estado.nombre === code) &&
              estado.categoria === "NO_INICIADO",
          ))
      : (states ?? []).some((state) => state.code === code) &&
        (project.permissions.manage ||
          (states ?? []).some(
            (state) =>
              state.code === code &&
              (state.category === "not_started" ||
                state.category === "NO_INICIADO" ||
                (!state.category && code === "PENDIENTE")),
          )));

  async function refreshAfterStatusChange() {
    const next = await getProject(project.id);
    onProjectChange(next);
    await refetch();
  }

  function onAction(kind: TaskActionKind, id: number) {
    setAction({ kind, taskId: id });
  }

  function toggle(task: Task, context: boolean, contextKey: string) {
    if (context) {
      setCollapsedContext((current) => {
        const result = new Set(current);
        if (result.has(contextKey)) result.delete(contextKey);
        else result.add(contextKey);
        return result;
      });
    } else {
      setExpanded((current) => {
        const result = new Set(current);
        if (result.has(task.id)) result.delete(task.id);
        else result.add(task.id);
        return result;
      });
    }
  }

  function toggleAllTasks() {
    setExpanded((current) => {
      const next = new Set(current);
      for (const id of parentKeys.ids) {
        if (allExpanded) next.delete(id);
        else next.add(id);
      }
      return next;
    });
    setCollapsedContext((current) => {
      const next = new Set(current);
      for (const key of parentKeys.contexts) {
        if (allExpanded) next.add(key);
        else next.delete(key);
      }
      return next;
    });
  }

  function rows(
    items: Task[],
    group: TaskListGroup,
    depth = 0,
    ancestors = new Set<number>(),
  ): ReactNode[] {
    return items
      .filter((task) => group.visible.has(task.id) && !ancestors.has(task.id))
      .flatMap((task) => {
        const children = (hierarchy.children.get(task.id) ?? []).filter(
          (child) => group.visible.has(child.id),
        );
        const context = !group.members.has(task.id);
        const contextKey = `${group.key}:${task.id}`;
        const open =
          Boolean(search.trim()) ||
          (context ? !collapsedContext.has(contextKey) : expanded.has(task.id));
        const next = new Set([...ancestors, task.id]);
        if (context && preferences.mode === "state") {
          return rows(children, group, depth, next);
        }
        const row: TaskRowModel = {
          task,
          parent:
            task.parent_id === null ? undefined : byId.get(task.parent_id),
          depth,
          context,
          open,
          searching: Boolean(search.trim()),
          childCount: children.length,
          descendantCount:
            children.length > 0
              ? hierarchy.descendants(task.id, new Set(), group.visible)
              : 0,
        };
        return [
          <TaskRow
            key={task.id}
            row={row}
            data={{ project, catalogs, changes }}
            actions={{
              onToggle: () => toggle(task, context, contextKey),
              onOpen: () => onAction("detail", task.id),
            }}
          />,
          ...(open ? [rows(children, group, depth + 1, next)] : []),
        ];
      });
  }

  const childTaskId =
    dialog.action?.kind === "child" ? dialog.action.taskId : undefined;
  const childParent =
    childTaskId === undefined
      ? undefined
      : dialog.tasks.find((task) => task.id === childTaskId);

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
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
                className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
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
        <TaskExpansionFilter
          expanded={allExpanded}
          disabled={!hasParents}
          onToggle={toggleAllTasks}
        />
      </ProjectToolbar>

      <div
        ref={region}
        className="relative min-h-0 flex-1 overflow-y-auto overflow-x-auto pl-8 pb-6"
      >
        {loading && <TaskTableSkeleton />}
        {!loading && visibleGroups.length > 0 && (
          <TaskTableHeader widths={widths} onResizeStart={startResize} />
        )}
        {!loading && visibleGroups.length === 0 && !search.trim() && (
          <div className="flex mt-12">
            <EmptyState
              icon={EmptyProjectIcon}
              title="Aún no hay tareas"
              description={
                canCreate
                  ? "Este proyecto todavía no tiene tareas. Crea la primera para empezar."
                  : "Este proyecto todavía no tiene tareas y no tienes permiso para crear una."
              }
              actions={
                canCreate && (
                  <Button
                    type="button"
                    size="base"
                    variant="secondary"
                    onClick={() => setAction({ kind: "create" })}
                  >
                    <PlusIcon className="size-4" />
                    Crear tarea
                  </Button>
                )
              }
              style="large"
            />
          </div>
        )}
        {!loading &&
          visibleGroups.map((group, index) => {
            const open = !collapsed.has(group.key);
            const groupId = `${listId}-group-${index}`;
            const groupState = groupBadgeState(group, projectEstados, states);
            const canCreateGroup = group.stateCode
              ? canCreateIn(group.stateCode)
              : project.permissions.create_tasks;

            return (
              <section
                className="relative mb-4"
                key={group.key}
                data-group-key={group.key}
              >
                <h2 className="mt-3 pb-2 text-xs">
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-400  dark:text-neutral-500"
                    onClick={() =>
                      setCollapsed((current) => {
                        const next = new Set(current);
                        if (next.has(group.key)) next.delete(group.key);
                        else next.add(group.key);
                        return next;
                      })
                    }
                  >
                    <ChevronDownIcon
                      className={`size-4 ${open ? "" : "-rotate-90"}`}
                      fill
                    />

                    <TaskGroupLabel
                      group={group}
                      mode={preferences.mode}
                      state={groupState}
                    />

                    <span className="text-xs text-neutral-600 dark:text-neutral-400 ml-2">
                      {group.members.size}
                    </span>
                  </button>
                </h2>

                <div id={groupId} hidden={!open}>
                  <TaskTable widths={widths}>
                    {rows(group.roots, group)}
                  </TaskTable>

                  {canCreateGroup && draftGroup === group.key ? (
                    <div className="-ml-0.5 max-w-200">
                      <QuickTaskRow
                        key={`${project.id}:${group.key}`}
                        project={project}
                        catalogs={catalogs}
                        groupCode={group.stateCode}
                        onCreated={acceptTask}
                        savingRef={pendingQuickTask}
                        onClose={(returnFocus = true) => {
                          setDraftGroup(null);
                          if (returnFocus) {
                            requestAnimationFrame(() =>
                              document
                                .getElementById(
                                  `${listId}-${encodeURIComponent(group.key)}-create`,
                                )
                                ?.focus({ preventScroll: true }),
                            );
                          }
                        }}
                        onDetachedCreated={(task) => {
                          if (listActive.current) {
                            setDraftGroup(null);
                            acceptTask(task);
                          }
                        }}
                      />
                    </div>
                  ) : (
                    canCreateGroup && (
                      <button
                        id={`${listId}-${encodeURIComponent(group.key)}-create`}
                        className="flex w-full cursor-pointer items-center gap-1.5 py-1.5 text-left text-xs font-medium 
                        text-neutral-600 dark:text-neutral-400 opacity-0 hover:opacity-100"
                        type="button"
                        onClick={() => {
                          if (!pendingQuickTask.current)
                            setDraftGroup(group.key);
                        }}
                      >
                        <span className="size-5 shrink-0" />
                        <CirclePlusIcon className="size-4 shrink-0" />
                        <span>Añadir tarea</span>
                      </button>
                    )
                  )}
                </div>
              </section>
            );
          })}
      </div>

      {dialog.action && dialog.action.kind === "create" && (
        <TaskForm
          project={dialog.project}
          catalogs={dialog.catalogs}
          initialState={dialog.action.stateCode}
          onSubmit={dialog.saveTask}
          onConfigured={dialog.configuredStates}
          onClose={dialog.close}
        />
      )}
      {dialog.action && dialog.action.kind === "child" && (
        <TaskForm
          project={dialog.project}
          catalogs={dialog.catalogs}
          parent={childParent}
          onSubmit={dialog.saveTask}
          onConfigured={dialog.configuredStates}
          onClose={dialog.close}
        />
      )}
      {dialog.action?.kind === "detail" && (
        <TaskDetailController
          controller={dialog}
          taskId={dialog.action.taskId}
          onUpdated={acceptTask}
        />
      )}

      {configuringStates && (
        <StatusConfigModal
          project={project}
          onConfigured={() => {
            void refreshAfterStatusChange();
          }}
          onClose={() => setConfiguringStates(false)}
        />
      )}
    </section>
  );
}
