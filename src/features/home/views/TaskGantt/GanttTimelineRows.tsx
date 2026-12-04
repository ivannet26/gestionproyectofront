import type { CSSProperties } from "react";
import type { GanttPreview } from "./ganttPointerGesture";
import type { Task } from "../../types";
import type { ConnectionRow, useGanttConnection } from "./useGanttConnection";
import type { GanttDateAnchor } from "./types";
import { missingGanttDates } from "./ganttSceneGeometry";
import { taskAssignees } from "../../utils/taskAssignees";
import GanttBarControls from "./GanttBarControls";
import GanttTimelineConnectors from "./GanttTimelineConnectors";
import TaskGanttBar from "./TaskGanttBar";
import Avatar from "../../../../shared/components/Avatar/Avatar";

interface Model {
  rows: ConnectionRow[];
  width: number;
  active: number | null;
  selected: readonly (string | number)[];
  edit: GanttPreview | null;
  programming: number | null;
  connection: ReturnType<typeof useGanttConnection>;
  canLink: boolean;
  protectedView: boolean;
  onOpen: (id: number) => void;
  onDates: (task: Task, anchor: GanttDateAnchor) => void;
  onLocate: (id: number) => void;
  canEdit: (task: Task) => boolean;
}
export default function GanttTimelineRows({ model: m }: { model: Model }) {
  return m.rows.map((row) => {
    const { task, geometry: bar } = row;
    const people = taskAssignees(task);
    const person =
      people.find(({ id }) => id === task.responsible_id) ?? people[0];
    const before = bar.labelSide === "before";
    const editable = !m.protectedView && m.canEdit(task);
    const active = m.connection.draft
      ? m.connection.draft.source === task.id ||
        m.connection.draft.target === task.id
      : (m.edit?.id ?? m.active) === task.id;
    const showSurface =
      editable && !m.connection.draft && m.edit?.mode !== "move";
    const showPorts = m.canLink && bar.connectable && !m.edit;
    const portsVisible =
      showPorts && (active || m.connection.draft?.targets?.has(task.id));
    const shift = portsVisible
      ? bar.portShift
      : active && showSurface
        ? bar.surfaceShift
        : 0;
    const available =
      bar.labelEdge === null
        ? 0
        : before
          ? bar.labelEdge
          : m.width - bar.labelEdge;
    return (
      <div
        key={task.id}
        className="gm-gantt-row-overlay group/gantt-row"
        data-connection-visible={active || undefined}
        data-selected={m.selected.includes(task.id) || undefined}
      >
        {m.programming === task.id && (
          <div
            className="gm-gantt-program-row"
            style={{ top: bar.y - 20, width: m.width }}
          />
        )}
        <TaskGanttBar
          row={row}
          editable={editable}
          active={m.edit?.id === task.id}
          showCompactControls={showSurface}
          onOpen={m.onOpen}
        />
        {m.connection.draft?.target === task.id &&
          bar.left !== null &&
          bar.right !== null && (
            <div
              className="gm-gantt-connection-target outline-2 -outline-offset-2 outline-sky-600 dark:outline-sky-300"
              style={{
                top: bar.y - 14,
                left: bar.left,
                width: bar.right - bar.left,
              }}
            />
          )}
        {bar.outside && (
          <button
            type="button"
            className="gm-gantt-offscreen"
            data-gantt-offscreen={task.id}
            aria-label={`Mostrar intervalo ${bar.outside === "before" ? "anterior" : "posterior"}: ${task.name}`}
            style={{
              left: bar.outside === "before" ? 0 : m.width - 24,
              top: bar.y - 12,
            }}
            onClick={() => m.onLocate(task.id)}
          >
            {bar.outside === "before" ? "‹" : "›"}
          </button>
        )}
        {!m.connection.draft &&
          m.edit?.mode !== "move" &&
          bar.real &&
          !bar.outside &&
          task.permissions.edit &&
          !m.protectedView && (
            <GanttBarControls
              task={task}
              bar={bar}
              editMode={m.edit?.id === task.id ? m.edit.mode : undefined}
              onDates={m.onDates}
              disabled={!editable}
            />
          )}
        {!bar.real && (
          <button
            type="button"
            data-gantt-missing-dates={task.id}
            title={missingGanttDates(task)}
            aria-label={`${missingGanttDates(task)}: ${task.name}`}
            aria-haspopup="dialog"
            className="gm-gantt-missing-dates group/marker pointer-events-auto absolute left-0 grid size-6 -translate-y-1/2 place-items-center rounded-md p-0 enabled:hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700 disabled:cursor-default dark:enabled:hover:bg-red-950 dark:focus-visible:outline-red-400"
            style={{ top: bar.y }}
            disabled={!editable}
            onClick={(event) =>
              m.onDates(task, {
                node: event.currentTarget,
                field: task.start_date ? "end" : "start",
              })
            }
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-[1px] bg-red-600 group-hover/marker:bg-red-700 group-focus-visible/marker:bg-red-700 dark:bg-red-400 dark:group-hover/marker:bg-red-300 dark:group-focus-visible/marker:bg-red-300"
            />
          </button>
        )}
        {bar.real &&
          !bar.outside &&
          bar.labelEdge !== null &&
          available > 0 && (
            <div
              className="gm-gantt-exterior pointer-events-auto absolute flex translate-x-(--gm-label-shift) -translate-y-1/2 items-center gap-1.5 text-xs motion-safe:transition-[translate]! motion-safe:duration-150! motion-safe:ease-out!"
              data-gantt-label-task={task.id}
              style={
                {
                  left: before ? undefined : bar.labelEdge,
                  right: before ? m.width - bar.labelEdge : undefined,
                  top: bar.y,
                  "--gm-label-shift": `${before ? -shift : shift}px`,
                  maxWidth: Math.max(0, available - shift),
                } as CSSProperties
              }
            >
              {person && (
                <Avatar
                  name={person.name}
                  title={person.name}
                  aria-label={person.name}
                  size="sm"
                  className="shrink-0 rounded-full bg-sky-700! text-xs font-medium text-neutral-100!"
                />
              )}
              <button
                type="button"
                className="min-w-0 truncate bg-transparent py-1 text-left text-xs group-data-[selected]/gantt-row:underline group-data-[selected]/gantt-row:underline-offset-2 focus-visible:outline-2 focus-visible:-outline-offset-2"
                title={task.name}
                aria-label={"Abrir detalle de " + task.name}
                onClick={() => m.onOpen(task.id)}
              >
                {task.name}
              </button>
            </div>
          )}
        {showPorts && (
          <GanttTimelineConnectors
            row={row}
            connection={m.connection}
            onOpen={m.onOpen}
          />
        )}
      </div>
    );
  });
}
