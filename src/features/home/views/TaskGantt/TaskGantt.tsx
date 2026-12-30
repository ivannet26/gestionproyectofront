import GanttVerticalNavigation from "./GanttVerticalNavigation";
import { TaskActions } from "./ganttActionsContext";
import GanttDependencyCreate from "./GanttDependencyCreate";
import { bindGanttBarLayout } from "./ganttBarLayout";
import { toGanttWindow } from "./ganttCalendar";
import GanttProjectRow from "./GanttProjectRow";
import GanttTaskNameDialog from "./GanttTaskNameDialog";
import GanttCellEditor from "./GanttCellEditor";
import type { CellAnchor } from "./ganttCellEdit";
import GanttRangeDialog from "./GanttRangeDialog";
import GanttDependencyUndo from "./GanttDependencyUndo";
import type { RemovedGanttLink } from "./GanttDependencyUndo";
import { useGanttPan } from "./useGanttPan";
import { DndContext } from "@dnd-kit/core";
import { useGanttTreeMove, useGanttTreeRow } from "./useGanttTreeMove";
import EditIcon from "../../../../shared/icons/actions/EditIcon";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties } from "react";
import { Gantt, Willow } from "@svar-ui/react-gantt";
import { Locale } from "@svar-ui/react-core";
import type { IColumnConfig } from "@svar-ui/react-gantt";
import type { GanttDateAnchor, GanttRow, TaskGanttProps } from "./types";
import {
  ganttColumnChoices,
  ganttFieldsButtonWidth,
  ganttNameColumn,
} from "./ganttColumns";
import { taskMetadataCell } from "./GanttTaskMetadataCell";
import { ganttDependencyCounts } from "./ganttQuery";
import { useGanttLayout } from "./useGanttLayout";
import { useTaskGantt } from "./useTaskGantt";
import TaskGanttToolbar from "./TaskGanttToolbar";
import GanttExportButton from "./GanttExportButton";
import TaskGanttScene from "./TaskGanttScene";
import GanttSplitter from "./GanttSplitter";
import GanttDependencyOperation from "./GanttDependencyOperation";
import { viewportCellWidth, viewportUnit } from "./ganttViewport";
import { useGanttCalendar } from "./useGanttCalendar";
import TaskGanttCalendarFeedback from "./TaskGanttCalendarFeedback";
import TaskGanttFields from "./TaskGanttFields";
import { GanttIconButton, ganttControl } from "./GanttControl";
import "@svar-ui/react-gantt/all.css";
import "./taskGantt.css";
import ChevronIcon from "../../../../shared/icons/nav/ChevronIcon";
import { StateIcon } from "./TaskCell";
type CellProps = Parameters<NonNullable<IColumnConfig["cell"]>>[0];
function TaskName({ row }: CellProps) {
  const task = row as unknown as GanttRow;
  const actions = useContext(TaskActions);
  const canMove = actions.canMove(task.id);
  const { setNode, isDragging, edge, onPointerDown } = useGanttTreeRow(
    task.id,
    canMove,
  );
  if (
    (
      row as {
        gmFooter?: boolean;
      }
    ).gmFooter
  )
    return (
      <button
        type="button"
        className="cursor-pointer px-1 py-1 text-xs"
        onClick={(event) => {
          event.stopPropagation();
          actions.createRoot();
        }}
      >
        + Tarea
      </button>
    );
  return (
    <div
      ref={setNode}
      data-gantt-tree-id={task.id}
      data-tree-origin={isDragging || undefined}
      data-tree-drop={edge}
      onPointerDown={onPointerDown}
      className="gm-gantt-tree-row relative flex h-full w-full min-w-0 items-center gap-1 pr-1 [.wx-row:hover_&]:pr-14 focus-within:pr-14 [@media(hover:none)]:pr-14 data-[tree-origin]:opacity-55 data-[tree-drop=inside]:bg-sky-100 dark:data-[tree-drop=inside]:bg-sky-950 data-[tree-drop=before]:before:absolute data-[tree-drop=before]:before:inset-x-0 data-[tree-drop=before]:before:top-0 data-[tree-drop=before]:before:h-0.5 data-[tree-drop=before]:before:bg-sky-600 data-[tree-drop=after]:after:absolute data-[tree-drop=after]:after:inset-x-0 data-[tree-drop=after]:after:bottom-0 data-[tree-drop=after]:after:h-0.5 data-[tree-drop=after]:after:bg-sky-600"
      style={{
        paddingInlineStart:
          Math.min(
            Math.max(
              0,
              ((
                row as {
                  $level?: number;
                }
              ).$level ?? 1) - 1,
            ),
            4,
          ) * 14,
      }}
    >
      <span className="inline-flex size-5 shrink-0 items-center justify-center">
        {task.gmHasChildren && (
          <button
            type="button"
            aria-label={
              (task.open ? "Contraer" : "Expandir") +
              " subtareas de " +
              task.text
            }
            aria-expanded={task.open}
            disabled={actions.filtered}
            onMouseDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
              event.currentTarget.focus({ preventScroll: true });
            }}
            onClick={(event) => {
              event.stopPropagation();
              actions.toggleBranch(task.id, !task.open);
            }}
            className="shrink-0 cursor-pointer rounded p-0.5 text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-1 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <span aria-hidden="true">
              <ChevronIcon
                className={"size-4 " + (task.open ? "" : "-rotate-90")}
              />
            </span>
          </button>
        )}
      </span>
      <span aria-hidden="true" className="inline-flex shrink-0">
        <StateIcon {...task.gmState} />
      </span>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          actions.openTask(task.id);
        }}
        title={task.text}
        aria-label={"Abrir tarea " + task.text}
        data-parent={task.gmHasChildren || undefined}
        data-gantt-tree-drag={canMove || undefined}
        className="min-w-0 flex-1 cursor-pointer truncate rounded px-1 py-1 text-left text-xs data-[parent]:font-semibold data-[gantt-tree-drag]:cursor-grab text-neutral-800 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-1 dark:text-neutral-200 dark:hover:bg-neutral-800"
      >
        <span className="block truncate">{task.text}</span>
        {task.gmContext && (
          <span className="block text-[10px] text-neutral-600 dark:text-neutral-300">
            Contexto
          </span>
        )}
        {task.gmParentId !== null && task.parent === 0 && (
          <span className="block text-[10px] text-neutral-600 dark:text-neutral-300">
            Subtarea
          </span>
        )}
      </button>
      <span
        className="gm-gantt-row-actions flex gap-1"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        {
          <button
            type="button"
            title={
              actions.canCreateChild(task.id)
                ? "Crear subtarea"
                : "No se permite crear subtareas en este estado o con tus permisos"
            }
            aria-disabled={!actions.canCreateChild(task.id)}
            aria-label={"Crear subtarea de " + task.text}
            className="cursor-pointer rounded border border-neutral-300 bg-white p-1 dark:border-neutral-600 dark:bg-neutral-900"
            onClick={() => {
              if (actions.canCreateChild(task.id)) actions.createChild(task.id);
            }}
          >
            <PlusIcon className="size-4" />
          </button>
        }
        {
          <button
            type="button"
            title={
              actions.canRename(task.id)
                ? "Editar nombre"
                : "No tienes permiso para editar esta tarea"
            }
            aria-disabled={!actions.canRename(task.id)}
            aria-label={"Cambiar nombre de " + task.text}
            className="cursor-pointer rounded border border-neutral-300 bg-white p-1 dark:border-neutral-600 dark:bg-neutral-900"
            onClick={() => {
              if (actions.canRename(task.id)) actions.rename(task.id);
            }}
          >
            <EditIcon className="size-4" />
          </button>
        }
      </span>
    </div>
  );
}
const nameColumn = {
  id: ganttNameColumn.id,
  header: ganttNameColumn.label,
  cell: TaskName,
  resize: false,
} satisfies IColumnConfig;

const metadataColumns = ganttColumnChoices.map(({ id, label, width }) => ({
  id,
  header: label,
  width,
  cell: taskMetadataCell(id),
  resize: false,
}));

const links: [] = [];
const localeWords = { calendar: { weekStart: 1 } };
const weekends = (date: Date, unit: string) =>
  unit === "day" && [0, 6].includes(date.getDay()) ? "gm-gantt-weekend" : "";
const taskTypes = [
  { id: "task", label: "Tarea" },
  { id: "gm-open-ended", label: "Sin fecha límite" },
];
export default function TaskGantt(props: TaskGanttProps) {
  const { tasks, onOpenTask } = props;
  const [compactPanel, setCompactPanel] = useState<"grid" | "chart">("chart");
  const [fieldsOpen, setFieldsOpen] = useState(false);
  const [dialog, setDialog] = useState<{
    task?: import("../../types").Task;
    parent?: import("../../types").Task;
    start?: string;
  } | null>(null);
  const [cell, setCell] = useState<CellAnchor | null>(null);
  const [range, setRange] = useState<{
    task: import("../../types").Task;
    anchor: GanttDateAnchor;
  } | null>(null);
  const [removedLinks, setRemovedLinks] = useState<RemovedGanttLink[]>([]);
  const [localProtected, setLocalProtected] = useState(false);
  const protectedView = props.protection?.active ?? localProtected;
  const setProtectedView = props.protection?.setActive ?? setLocalProtected;
  const [linkOperation, setLinkOperation] = useState<{
    source: number;
    target: number;
    autoRemove?: boolean;
    type?: import("../../types").DependencyType;
  } | null>(null);
  const [creatingLink, setCreatingLink] = useState(false);
  const [changingLink, setChangingLink] = useState(false);
  const linkBusy = creatingLink || changingLink;
  const [linkCreate, setLinkCreate] = useState<{
    source: number;
    target: number;
    type: import("../../types").DependencyType;
    previous?: import("../../types").DependencyType | null;
  } | null>(null);
  const [hintHost, setHintHost] = useState<HTMLSpanElement | null>(null);
  const fieldsTrigger = useRef<HTMLButtonElement>(null);
  const transferTriggerFocus = useRef(false);
  const captureFieldsTrigger = useCallback((node: HTMLButtonElement | null) => {
    if (!node) {
      transferTriggerFocus.current =
        document.activeElement === fieldsTrigger.current;
    } else if (transferTriggerFocus.current) {
      node.focus({ preventScroll: true });
      transferTriggerFocus.current = false;
    }
    fieldsTrigger.current = node;
  }, []);
  const fieldsWereOpen = useRef(false);
  useLayoutEffect(() => {
    if (fieldsWereOpen.current && !fieldsOpen)
      fieldsTrigger.current?.focus({ preventScroll: true });
    fieldsWereOpen.current = fieldsOpen;
  }, [fieldsOpen]);
  const calendar = useGanttCalendar(tasks, props.onCreated, !protectedView);
  const { pending, syncRevision } = calendar;
  const controls = useTaskGantt(props, calendar.allowPreview, calendar.attach);
  const {
    viewport,
    scales,
    selected,
    attach,
    resizeGrid,
    toggleBranch,
    filtered,
  } = controls;
  useLayoutEffect(
    () => calendar.gesture.setNavigation(controls.navigation.scrollBy),
    [calendar.gesture, controls.navigation],
  );
  useLayoutEffect(() => {
    if (controls.api)
      return bindGanttBarLayout(
        controls.api,
        calendar.gesture.layout,
        calendar.gesture.dragging,
      );
  }, [controls.api, calendar.gesture]);
  const layout = useGanttLayout();
  const { canvas: canvasRef, visible, gridWidth } = layout;
  const boundaryWidth = controls.actualGridWidth ?? gridWidth;
  const visibleColumns = useMemo<IColumnConfig[]>(() => {
    const optional = metadataColumns.filter(({ id }) => visible.has(id));
    const optionalWidth = optional.reduce(
      (sum, column) => sum + column.width,
      0,
    );
    const nameWidth = Math.max(
      boundaryWidth - optionalWidth - ganttFieldsButtonWidth,
      Math.min(ganttNameColumn.width, Math.floor(boundaryWidth * 0.56)),
    );
    const columns = [{ ...nameColumn, width: nameWidth }, ...optional];
    return columns.map((column, index) =>
      index === columns.length - 1
        ? {
            ...column,
            width: column.width + ganttFieldsButtonWidth,
          }
        : column,
    );
  }, [visible, boundaryWidth]);
  const rows = useMemo(
    () => [
      ...controls.rows.map((row) => ({
        ...row,
        ...(calendar.snapshot.get(row.id)?.status === "pending"
          ? {
              ...toGanttWindow(calendar.snapshot.get(row.id)!.proposal),
              type: "task",
            }
          : {}),
        gmCalendarPending:
          pending(row.id) ||
          calendar.snapshot.get(row.id)?.status === "pending",
        gmPaint: calendar.revision + ":" + calendar.paint + ":" + syncRevision,
      })),
      ...(props.project.permissions.create_tasks
        ? [
            {
              id: -1,
              parent: 0,
              text: "",
              type: "gm-open-ended",
              gmFooter: true,
            },
          ]
        : []),
    ],
    [
      controls.rows,
      calendar.revision,
      calendar.paint,
      calendar.snapshot,
      pending,
      syncRevision,
      props.project.permissions.create_tasks,
    ],
  );
  useLayoutEffect(() => {
    resizeGrid(gridWidth);
  }, [resizeGrid, gridWidth]);
  useEffect(() => {
    calendar.gesture.cancel();
  }, [calendar.gesture, viewport.scale, viewport.zoomLevel, controls.filters]);
  useEffect(() => {
    calendar.gesture.refresh();
  }, [calendar.gesture, rows, calendar.preview, viewport]);
  const {
    down: panDown,
    dragging: panning,
    captureSurface,
    vertical,
  } = useGanttPan(
    controls.api,
    protectedView,
    controls.manualNavigation,
    controls.navigation,
  );
  const compact =
    layout.canvasWidth > 0 &&
    layout.canvasWidth - (vertical.hasTaskOverflow ? 16 : 0) <= 650;
  const chartOnly = compact && compactPanel === "chart";
  const fieldsButton = (
    <GanttIconButton
      id="gantt-fields-trigger"
      ref={captureFieldsTrigger}
      label="Añadir o quitar columnas"
      aria-haspopup="dialog"
      aria-expanded={fieldsOpen}
      aria-controls="gantt-fields-panel"
      onClick={() => setFieldsOpen((open) => !open)}
    >
      <PlusIcon className="size-4" />
    </GanttIconButton>
  );
  const byId = useMemo(
    () => new Map(props.tasks.map((task) => [task.id, task])),
    [props.tasks],
  );
  const dependencyCounts = useMemo(
    () => ganttDependencyCounts(controls.dependencies),
    [controls.dependencies],
  );
  const treeMove = useGanttTreeMove(
    props,
    controls.rows,
    byId,
    filtered,
    protectedView,
    controls.api,
    vertical.step,
  );
  function changeLink(
    source: number, target: number,
    type?: import("../../types").DependencyType,
    previous?: import("../../types").DependencyType | null,
  ) {
    if (protectedView || props.actionsDisabled || linkBusy) return;
    if (type) {
      setCreatingLink(true);
      setLinkCreate({ source, target, type, previous });
    } else {
      setLinkOperation({ source, target, autoRemove: true });
    }
  }
  const actions = {
    metadata: {
      tasks: byId,
      dependencies: dependencyCounts,
      priorities: props.catalogs.priorities,
      today: controls.today,
      canEditDates: (task: import("../../types").Task) =>
        !protectedView &&
        !props.actionsDisabled &&
        calendar.operations.canStart(task),
      locked: protectedView,
      busy: Boolean(props.actionsDisabled),
      linkBusy,
      canManage: props.project.permissions.manage,
      edit: setCell,
    },
    canMove: treeMove.canMove,
    openTask: onOpenTask,
    toggleBranch,
    filtered,
    createRoot: () => setDialog({}),
    createChild: (id: number) => setDialog({ parent: byId.get(id) }),
    rename: (id: number) => setDialog({ task: byId.get(id) }),
    canCreateChild: (id: number) =>
      !props.actionsDisabled && Boolean(byId.get(id)?.permissions.create_child),
    canRename: (id: number) =>
      !props.actionsDisabled && Boolean(byId.get(id)?.permissions.edit),
  };
  return (
    <DndContext
      sensors={treeMove.sensors}
      collisionDetection={treeMove.collisionDetection}
      autoScroll={false}
      onDragStart={treeMove.start}
      onDragMove={treeMove.move}
      onDragEnd={treeMove.end}
      onDragCancel={treeMove.stopScroll}
    >
      <TaskActions.Provider value={actions}>
        <div className="sr-only">
          <h2 className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            Ventana de tareas
          </h2>
          <p className="m-0 text-xs text-neutral-600 dark:text-neutral-300">
            {tasks.some((task) => task.permissions.edit)
              ? "Arrastre y ajuste de fechas"
              : "Solo lectura"}
          </p>
        </div>
        <TaskGanttToolbar
          controls={controls}
          onRefresh={props.onRetry}
          loading={props.loading}
          createAction={props.createAction}
          protectedView={protectedView}
          onProtect={() => {
            calendar.gesture.cancel();
            if (!linkBusy) setLinkOperation(null);
            setProtectedView(!protectedView);
          }}
        >
          {compact && (
            <button
              type="button"
              className={ganttControl}
              onClick={() => setCompactPanel(chartOnly ? "grid" : "chart")}
            >
              {chartOnly ? "Mostrar tabla" : "Mostrar calendario"}
            </button>
          )}
          {chartOnly && fieldsButton}
          <GanttExportButton
            key={props.project.id}
            project={props.project}
            hasChanges={() =>
              Boolean(
                props.actionsDisabled || linkBusy || linkCreate || linkOperation ||
                range || cell || dialog || calendar.hasPendingChanges()
              )
            }
          />
        </TaskGanttToolbar>
        {controls.rows.length === 0 && tasks.length > 0 && !props.loading && (
          <p
            role="status"
            className="py-3 text-xs text-neutral-800 dark:text-neutral-200"
          >
            No hay tareas que coincidan con los filtros.
          </p>
        )}
        {tasks.some((task) => task.due_date === null) && (
          <p className="sr-only">
            Las tareas sin fecha límite conservan su inicio en la tabla y no
            tienen barra temporal.
          </p>
        )}
        <div className="gm-gantt-body relative -mr-4 flex min-h-0 min-w-0 flex-1 items-stretch">
          <div
            ref={(node) => {
              canvasRef.current = node;
              captureSurface(node);
            }}
            className="gm-gantt-canvas flex min-h-0 min-w-0 flex-1 flex-col overscroll-x-contain overflow-hidden outline-none group/gantt-canvas"
            tabIndex={0}
            role="region"
            aria-label="Calendario de tareas; tabla y línea de tiempo"
            onWheelCapture={(event) => {
              if (
                (event.deltaX || event.shiftKey) &&
                !(
                  event.target instanceof Element &&
                  event.target.closest(".wx-table-container")
                )
              )
                controls.manualNavigation();
            }}
          >
            <GanttProjectRow
              project={props.project}
              tasks={tasks}
              width={boundaryWidth}
              controls={controls}
              hintRef={setHintHost}
            />

            <div
              className="gm-task-gantt relative min-h-0 min-w-0 flex-1 data-[vertical-overflow]:mr-4"
              data-vertical-overflow={vertical.hasTaskOverflow || undefined}
              data-calendar-dragging={Boolean(calendar.preview) || undefined}
              data-protected={protectedView || undefined}
              data-panning={panning || undefined}
              data-gantt-scale={viewport.scale}
              data-gantt-zoom={viewport.zoomLevel}
              data-gantt-window-start={viewport.start.getTime()}
              data-gantt-window-end={viewport.end.getTime()}
              onPointerDownCapture={(event) => {
                if (!panDown(event) && !protectedView)
                  calendar.onPointerDownCapture(event);
              }}
            >
              <div
                className="gm-gantt-native [&_.wx-gantt]:overflow-clip! [&_.wx-area]:h-(--gm-gantt-area-height)! [&_.wx-table-box]:overflow-clip! [&_.wx-table-container]:overscroll-x-contain [&_.wx-col-text]:sticky! [&_.wx-col-text]:left-0 [&_.wx-col-text]:z-2 [&_.wx-col-text]:bg-(--wx-background) [&_.wx-row:hover_.wx-col-text]:bg-(--wx-background-hover) [&_.wx-row[aria-selected=true]_.wx-col-text]:bg-(--wx-table-select-background) [&_[role=columnheader].wx-col-text]:bg-(--wx-background-alt) [&_.wx-table_[role=columnheader]]:px-2! [&_.wx-table_[role=columnheader]_.wx-text]:normal-case! [&_.wx-table_[role=columnheader]_.wx-sort:empty]:hidden!"
                style={
                  {
                    "--gm-gantt-area-height": vertical.height
                      ? `${vertical.height + vertical.maximum}px`
                      : undefined,
                  } as CSSProperties
                }
              >
                <Locale words={localeWords}>
                  <Willow fonts={false}>
                    <Gantt
                      tasks={rows}
                      taskTypes={taskTypes}
                      links={links}
                      columns={visibleColumns}
                      scales={scales}
                      selected={selected}
                      start={viewport.start}
                      end={viewport.end}
                      autoScale={false}
                      durationUnit="day"
                      lengthUnit="day"
                      inclusiveEnd
                      cellWidth={viewportCellWidth(viewport)}
                      cellHeight={40}
                      scaleHeight={28}
                      gridWidth={gridWidth}
                      highlightTime={weekends}
                      displayMode={compact ? compactPanel : "all"}
                      readonly
                      ref={attach}
                      onOpenTask={controls.onOpenTask}
                      onSelectTask={controls.onSelectTask}
                    />
                  </Willow>
                </Locale>
              </div>

              <GanttVerticalNavigation
                model={vertical}
                header={scales.length * 28}
              />
              {!chartOnly && (
                <div
                  className="absolute z-10 flex -translate-x-full items-center bg-white px-1 dark:bg-neutral-900"
                  style={{
                    left: compact ? "100%" : boundaryWidth - 2,
                    top: 0,
                    height: scales.length * 28 - 1,
                  }}
                >
                  {fieldsButton}
                </div>
              )}
              {!compact && (
                <GanttSplitter
                  width={boundaryWidth}
                  available={layout.available}
                  onResize={resizeGrid}
                  onCommit={layout.setPreferredWidth}
                />
              )}
              <TaskGanttScene
                hintHost={hintHost}
                project={props.project}
                vertical={vertical}
                api={controls.api}
                tasks={tasks}
                dependencies={controls.dependencies}
                today={controls.today}
                unit={viewportUnit(viewport)}
                navigationKey={`${viewport.scale}:${viewport.zoomLevel}:${JSON.stringify(controls.filters)}`}
                calendar={calendar}
                protectedView={protectedView}
                onDates={(task, anchor) => setRange({ task, anchor })}
                onOpen={onOpenTask}
                onNavigate={controls.manualNavigation}
                navigation={controls.navigation}
                onLocate={controls.locate}
                canLink={!protectedView && !props.actionsDisabled && !linkBusy}
                onLink={(source, target, type) => {
                  if (type) changeLink(source, target, type);
                }}
                onRemove={(source, target) => changeLink(source, target)}
                onInspect={(source, target) => {
                  if (!linkBusy) setLinkOperation({ source, target });
                }}
              />
            </div>
          </div>
          {fieldsOpen && (
            <TaskGanttFields
              layout={layout}
              onClose={() => setFieldsOpen(false)}
            />
          )}
        </div>
        <TaskGanttCalendarFeedback calendar={calendar} />
        {linkCreate && (
          <GanttDependencyCreate
            key={`${props.project.id}:${linkCreate.source}:${linkCreate.target}`}
            props={props}
            operation={linkCreate}
            onBusyChange={setCreatingLink}
            onClose={() => {
              setLinkCreate(null);
              setCreatingLink(false);
            }}
          />
        )}
        {dialog && (
          <GanttTaskNameDialog
            key={String(dialog.task?.id) + ":" + String(dialog.parent?.id)}
            project={props.project}
            task={dialog.task}
            parent={dialog.parent}
            initialStart={dialog.start}
            onConsult={props.onMoved}
            onSaved={(saved) => {
              props.onCreated(saved);
              if (saved.parent_id !== null)
                controls.toggleBranch(saved.parent_id, true);
            }}
            onClose={() => setDialog(null)}
          />
        )}
        {cell && !protectedView && (
          <GanttCellEditor
            key={cell.taskId + cell.column}
            anchor={cell}
            props={props}
            calendar={calendar.operations}
            changeLink={changeLink}
            onClose={() => setCell(null)}
          />
        )}
        {range && (
          <GanttRangeDialog
            key={range.task.id}
            task={range.task}
            anchor={range.anchor}
            props={props}
            onClose={() => setRange(null)}
          />
        )}
        <div className="pointer-events-none fixed bottom-14 left-4 z-60 grid max-h-[70vh] gap-2 overflow-y-auto">
          {removedLinks.map((removed) => (
            <GanttDependencyUndo
              key={
                removed.source + ":" + removed.target + ":" + removed.expires
              }
              props={props}
              removed={removed}
              readOnly={protectedView || props.actionsDisabled}
              onClose={() =>
                setRemovedLinks((current) =>
                  current.filter((item) => item !== removed),
                )
              }
            />
          ))}
        </div>
        {linkOperation && (
          <GanttDependencyOperation
            key={`${linkOperation.source}:${linkOperation.target}`}
            props={props}
            autoRemove={linkOperation.autoRemove}
            onRemoved={(source, target, type, receipt) =>
              setRemovedLinks(() => [
                {
                  source,
                  target,
                  type,
                  token: receipt?.token,
                  expires: receipt?.expires ?? Date.now() + 10000,
                },
              ])
            }
            readOnly={protectedView || props.actionsDisabled}
            initialType={linkOperation.type}
            sourceId={linkOperation.source}
            targetId={linkOperation.target}
            onBusyChange={setChangingLink}
            onClose={() => {
              setLinkOperation(null);
              setChangingLink(false);
            }}
          />
        )}
      </TaskActions.Provider>
    </DndContext>
  );
}
