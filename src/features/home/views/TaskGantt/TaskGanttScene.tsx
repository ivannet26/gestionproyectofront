import GanttRangeHint from "./GanttRangeHint";
import GanttConnectionPreview from "./GanttConnectionPreview";
import GanttDependencyLayer from "./GanttDependencyLayer";
import GanttTimeGrid from "./GanttTimeGrid";
import { useGanttChartLayout } from "./useGanttChartLayout";
import { ganttRangeLabel } from "./ganttRangeLabel";
import { scheduleLabel } from "../../utils/taskSchedule";
import type { useGanttVerticalScroll } from "./useGanttVerticalScroll";
import { useGanttScheduling } from "./useGanttScheduling";
import GanttSchedulingPreview from "./GanttSchedulingPreview";
import type { GanttUnit } from "./ganttViewport";
import type { useGanttCalendar } from "./useGanttCalendar";
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from "react";
import type { IApi } from "@svar-ui/react-gantt";
import type { Task, Project } from "../../types";
import type { GanttDependency } from "./ganttQuery";
import { datePosition } from "./ganttGeometry";
import { routeGanttDependencies } from "./ganttDependencyRouting";
import { ganttBarGeometry, hasGanttInterval } from "./ganttSceneGeometry";
import { useGanttConnection } from "./useGanttConnection";
import type { ConnectionRow } from "./useGanttConnection";
import GanttTimelineRows from "./GanttTimelineRows";
import GanttTimeHeader from "./GanttTimeHeader";
import { ganttDay } from "./ganttViewport";
import type { GanttNavigation } from "./ganttNavigation";
import { toGanttWindow } from "./ganttCalendar";
import type { GanttDateAnchor } from "./types";
interface Props {
  hintHost: HTMLSpanElement | null;
  vertical: ReturnType<typeof useGanttVerticalScroll>;
  project: Project;
  api: IApi | null;
  tasks: Task[];
  dependencies: GanttDependency[];
  today: string;
  unit: GanttUnit;
  navigationKey: string;
  navigation: GanttNavigation;
  onLocate: (id: number) => void;
  calendar: ReturnType<typeof useGanttCalendar>;
  protectedView: boolean;
  onDates: (task: Task, anchor: GanttDateAnchor) => void;
  onOpen: (id: number) => void;
  onNavigate: () => void;
  canLink: boolean;
  onLink: (
    source: number,
    target: number,
    type?: import("../../types").DependencyType,
  ) => void;
  onInspect: (source: number, target: number) => void;
  onRemove: (source: number, target: number) => void;
}
export default function TaskGanttScene(props: Props) {
  const { api, tasks, dependencies, today } = props;
  const [, paint] = useState(0);
  const region = useRef<HTMLDivElement>(null);
  const chartLayout = useGanttChartLayout(api, region);
  const [hovered, setHovered] = useState<number | null>(null);
  const [reading, setReading] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const scheduling = useGanttScheduling(region, {
    api,
    height: props.vertical.height,
    project: props.project,
    tasks,
    unit: props.unit,
    enabled: !props.protectedView,
    navigationKey: props.navigationKey,
    navigation: props.navigation,
    calendar: props.calendar,
  });
  const byId = useMemo(
    () => new Map(tasks.map((task) => [task.id, task])),
    [tasks],
  );
  const adjacency = useMemo(() => {
    const index = new Map<number, GanttDependency[]>();
    for (const edge of dependencies)
      for (const id of [edge.predecessor.id, edge.successor.id]) {
        const group = index.get(id) ?? [];
        group.push(edge);
        index.set(id, group);
      }
    return index;
  }, [dependencies]);
  const active = hovered ?? focused;
  const snapshot = api?.getState();
  const state = snapshot && {
    ...snapshot,
    _chartWidth: chartLayout.width || snapshot._chartWidth,
  };
  const currentRows = useRef<ConnectionRow[]>([]);
  function sceneRows() {
    if (!state) return [];
    const cellHeight = state.cellHeight ?? 40;
    const start = Math.max(0, Math.floor(state.scrollTop / cellHeight));
    return state._tasks
      .slice(
        start,
        start + Math.ceil((state._chartHeight ?? 0) / cellHeight) + 1,
      )
      .flatMap((row, index) => {
        const task = byId.get(Number(row.id));
        if (!task) return [];
        const proposal =
          props.calendar.preview?.id === task.id
            ? props.calendar.preview
            : props.calendar.snapshot.get(task.id)?.status === "pending"
              ? props.calendar.snapshot.get(task.id)!.proposal
              : undefined;
        const rendered = proposal ? { ...task, ...proposal } : task;
        const window = toGanttWindow(rendered);
        const x =
          hasGanttInterval(rendered) && window.start
            ? datePosition(window.start, state)
            : undefined;
        const end =
          hasGanttInterval(rendered) && window.end
            ? datePosition(window.end, state)
            : undefined;
        const geometry = ganttBarGeometry(
          rendered,
          {
            $x: x,
            $w: x !== undefined && end !== undefined ? end - x : undefined,
            $y: (start + index) * cellHeight,
          },
          {
            scrollLeft: state.scrollLeft,
            scrollTop: state.scrollTop,
            width: chartLayout.width || state._chartWidth || 0,
            height: props.vertical.height,
            cellHeight,
          },
          props.canLink,
          !props.protectedView && task.permissions.edit,
        );
        return geometry
          ? [
              {
                task: rendered,
                geometry,
                color: row.gmState?.color,
                hasChildren: row.gmHasChildren,
                pending: row.gmCalendarPending,
              },
            ]
          : [];
      });
  }
  const connection = useGanttConnection(
    api,
    props.canLink,
    region,
    () => currentRows.current,
    props.onLink,
    props.onNavigate,
    props.navigationKey,
    props.navigation,
    { height: props.vertical.height, tasks },
  );
  const rows = sceneRows();
  useLayoutEffect(() => {
    currentRows.current = rows;
  }, [rows]);
  useEffect(() => {
    if (!api) return;
    let frame = 0;
    let lastPointer: { x: number; y: number } | null = null;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (lastPointer) {
          const target = document.elementFromPoint(
            lastPointer.x,
            lastPointer.y,
          );
          track(lastPointer.x, lastPointer.y, target);
        }
        paint((value) => value + 1);
      });
    };
    const tag = Symbol("gm-gantt-scene");
    const reactive = api.getReactiveState();
    const unsubscribe = [
      reactive.tasks,
      reactive._tasks,
      reactive._scales,
      reactive.scrollLeft,
      reactive.scrollTop,
      reactive.gridWidth,
      reactive._chartWidth,
      reactive._chartHeight,
    ].map((store) => store?.subscribe(update));
    for (const action of [
      "scroll-chart",
      "render-data",
      "resize-chart",
      "resize-grid",
      "open-task",
      "drag-task",
      "select-task",
    ])
      api.on(action, update, { tag });
    const node = region.current?.parentElement;
    function track(clientX: number, clientY: number, target: Element | null) {
      const bounds = region.current?.getBoundingClientRect();
      if (!bounds) return;
      const view = api?.getState();
      if (!view) return;
      const header = view._scales?.height ?? 56;
      const y = clientY - bounds.top - header;
      const index = Math.floor((y + view.scrollTop) / (view.cellHeight ?? 40));
      const rowId = Number(view._tasks[index]?.id);
      const onLink = target?.closest(
        "[data-gantt-link-hit],[data-remove-link]",
      );
      setReading(
        !onLink && y >= 0 && clientY < bounds.bottom && rowId > 0
          ? rowId
          : null,
      );
      if (onLink || clientX < bounds.left || clientX >= bounds.right) {
        setHovered(null);
        return;
      }
      const label = target?.closest<HTMLElement>("[data-gantt-label-task]");
      if (label) {
        setHovered(Number(label.dataset.ganttLabelTask));
        return;
      }
      const hit = target?.closest<HTMLElement>(
        "[data-gantt-calendar-task],[data-gantt-edit-task],[data-connector-task]",
      );
      if (hit) {
        setHovered(
          Number(
            hit.dataset.ganttCalendarTask ??
              hit.dataset.ganttEditTask ??
              hit.dataset.connectorTask,
          ),
        );
        return;
      }
      const x = clientX - bounds.left;
      // Bridge the short gaps only after the pointer has entered this task.
      setHovered((previous) => {
        const bar = currentRows.current.find(
          (row) => row.task.id === previous,
        )?.geometry;
        if (!bar || bar.controlLeft === null || bar.controlRight === null)
          return null;
        const start = Math.min(
          bar.controlLeft,
          (bar.startConnector ?? bar.controlLeft) - 12,
        );
        const end = Math.max(
          bar.controlRight,
          (bar.endConnector ?? bar.controlRight) + 12,
        );
        return Math.abs(bar.y - y) <= 12 && x >= start && x <= end
          ? previous
          : null;
      });
    }
    const move = (event: globalThis.PointerEvent) => {
      lastPointer = { x: event.clientX, y: event.clientY };
      track(
        event.clientX,
        event.clientY,
        event.target instanceof Element ? event.target : null,
      );
    };
    const leave = () => {
      lastPointer = null;
      setReading(null);
      setHovered(null);
    };
    const focus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.matches(":focus-visible")) return;
      setHovered(null);
      const bar =
        event.target.closest(
          "[data-gantt-calendar-task],[data-gantt-edit-task],[data-connector-task],[data-gantt-label-task]",
        ) ?? event.target.querySelector("[data-gantt-calendar-task]");
      if (bar instanceof HTMLElement)
        setFocused(
          Number(
            bar.dataset.ganttCalendarTask ??
              bar.dataset.ganttEditTask ??
              bar.dataset.connectorTask ??
              bar.dataset.ganttLabelTask,
          ),
        );
    };
    const blur = () => setFocused(null);
    node?.addEventListener("lostpointercapture", update);
    node?.addEventListener("pointerleave", leave);
    node?.addEventListener("focusin", focus);
    node?.addEventListener("focusout", blur);
    node?.addEventListener("pointermove", move, true);
    update();
    return () => {
      for (const stop of unsubscribe) stop?.();
      cancelAnimationFrame(frame);
      api.detach(tag);
      node?.removeEventListener("pointermove", move, true);
      node?.removeEventListener("lostpointercapture", update);
      node?.removeEventListener("pointerleave", leave);
      node?.removeEventListener("focusin", focus);
      node?.removeEventListener("focusout", blur);
    };
  }, [api]);
  if (!state) return null;
  const width = state._chartWidth ?? 0,
    height = props.vertical.height,
    header = state._scales?.height ?? 56;
  const edges = new Map<string, GanttDependency>();
  for (const row of rows)
    for (const edge of adjacency.get(row.task.id) ?? [])
      edges.set(edge.id, edge);
  const routed = routeGanttDependencies(
    rows,
    [...edges.values()],
    width,
    height,
  );
  const todayX = datePosition(ganttDay(today), state) - state.scrollLeft;
  const todayVisible =
    todayX >= 0 &&
    todayX <= width &&
    state._scales &&
    ganttDay(today) >= state._scales.start &&
    ganttDay(today) < state._scales.end;
  const draft = connection.draft;
  const program = !draft && !props.calendar.preview ? scheduling : null;
  const edit = props.calendar.preview;
  const editingRow = edit && rows.find((row) => row.task.id === edit.id);
  const hintRow =
    !draft && !program
      ? (editingRow ??
        rows.find(
          (row) =>
            row.task.id === active &&
            row.geometry.real &&
            !row.geometry.outside,
        ))
      : undefined;
  const original = edit?.mode === "move" ? byId.get(edit.id) : undefined;
  const originalWindow = original && toGanttWindow(original);
  const extent = editingRow?.geometry;
  const guideRow = rows.find(
    (row) => row.task.id === (draft ? draft.target : (edit?.id ?? reading)),
  );
  const cellHeight = state.cellHeight ?? 40;
  const guideTop = guideRow ? guideRow.geometry.y - cellHeight / 2 : 0;
  return (
    <>
      {guideRow && (
        <div
          aria-hidden="true"
          className="gm-gantt-row-guide pointer-events-none absolute inset-x-0 z-1 bg-sky-800/5 dark:bg-sky-200/6"
          style={{
            top: header + Math.max(0, guideTop),
            height:
              Math.min(height, guideTop + cellHeight) - Math.max(0, guideTop),
          }}
        />
      )}
      <div
        ref={region}
        className="gm-gantt-scene"
        style={{
          left: chartLayout.left,
          top: 0,
          width,
          bottom: 0,
        }}
      >
        <GanttTimeGrid state={state} host={chartLayout.grid} height={height} />
        <GanttTimeHeader state={state} />
        {todayVisible && (
          <div
            className="gm-gantt-today pointer-events-none z-10 opacity-80 before:outline before:outline-white dark:before:outline-neutral-900"
            style={{ left: todayX, top: header }}
            role="img"
            aria-label={"Hoy: " + today}
            title={"Hoy: " + today}
          >
            <span hidden>Hoy</span>
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden"
          style={{ top: header }}
        >
          {extent && originalWindow?.start && originalWindow.end && (
            <div
              aria-hidden="true"
              data-gantt-original-interval=""
              className="pointer-events-none absolute h-6 -translate-y-1/2 rounded-lg border border-dashed border-neutral-500 bg-neutral-100/30 dark:border-neutral-400 dark:bg-neutral-800/35"
              style={{
                left:
                  datePosition(originalWindow.start, state) - state.scrollLeft,
                top: extent.y,
                width:
                  datePosition(originalWindow.end, state) -
                  datePosition(originalWindow.start, state),
              }}
            />
          )}
          <GanttDependencyLayer
            model={{
              routes: routed.routes,
              rows,
              width,
              height,
              header: 0,
              activeTask: active,
              gesturing: Boolean(edit || draft || program?.width !== undefined),
              canRemove: props.canLink,
              onInspect: props.onInspect,
              onRemove: props.onRemove,
            }}
          />
          <GanttTimelineRows
            model={{
              rows,
              width,
              active,
              selected: state.selected ?? [],
              edit,
              programming: program?.id ?? null,
              connection,
              canLink: props.canLink,
              protectedView: props.protectedView,
              onOpen: props.onOpen,
              onDates: props.onDates,
              onLocate: props.onLocate,
              canEdit: props.calendar.operations.canStart,
            }}
          />
          {draft && (
            <GanttConnectionPreview
              draft={draft}
              rows={rows}
              header={header}
              hintHost={props.hintHost}
            />
          )}
        </div>
        {hintRow && (
          <GanttRangeHint
            x={
              (edit?.mode === "end"
                ? hintRow.geometry.right
                : hintRow.geometry.left) ?? 0
            }
            y={header + hintRow.geometry.y - 17}
            width={width}
          >
            {hintRow.task.schedule?.precision === "hour"
              ? scheduleLabel(hintRow.task)
              : ganttRangeLabel(hintRow.task.start_date, hintRow.task.due_date)}
            {hintRow.task.schedule?.precision === null &&
              " · Precisión histórica desconocida"}
          </GanttRangeHint>
        )}
        <GanttSchedulingPreview preview={program} width={width} />
      </div>
    </>
  );
}
