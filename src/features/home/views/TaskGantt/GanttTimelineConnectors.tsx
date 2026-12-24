import type { ConnectionRow, useGanttConnection } from "./useGanttConnection";

export default function GanttTimelineConnectors({
  row,
  connection,
  onOpen,
}: {
  row: ConnectionRow;
  connection: ReturnType<typeof useGanttConnection>;
  onOpen: (id: number) => void;
}) {
  const { task, geometry: bar } = row;
  const { draft } = connection;
  return (["start", "end"] as const).map((side) => {
    const x = side === "start" ? bar.startConnector : bar.endConnector;
    if (x === null) return null;
    const y = side === "start" ? bar.startConnectorY : bar.endConnectorY;
    const source = draft?.source === task.id && draft.side === side;
    const endpoint = draft?.target === task.id && draft.targetSide === side;
    const invalid =
      draft?.targets && !draft.targets.has(task.id) && draft.source !== task.id;
    return (
      <button
        key={side}
        type="button"
        data-connector-task={task.id}
        data-connector-side={side}
        data-drop-target={draft?.targets?.has(task.id) || undefined}
        data-connection-endpoint={endpoint || undefined}
        disabled={invalid}
        data-edge={y !== bar.y || undefined}
        className="gm-gantt-connector group/port pointer-events-none data-[drop-target]:pointer-events-auto data-[drop-target]:opacity-100 absolute grid size-6 data-[edge]:h-3.5 -translate-1/2 touch-none place-items-center rounded-full border-0 bg-transparent p-0 opacity-0 motion-safe:transition-opacity! motion-safe:duration-100! group-data-[connection-visible]/gantt-row:pointer-events-auto group-data-[connection-visible]/gantt-row:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-1 enabled:cursor-crosshair! disabled:cursor-not-allowed"
        style={{ left: x, top: y }}
        aria-label={`Crear dependencia desde ${task.name}, ${side === "start" ? "inicio" : "fin"}`}
        onPointerDown={(event) => connection.start(event, task.id, side)}
        onClick={() => onOpen(task.id)}
      >
        <span
          aria-hidden="true"
          data-selected={source || endpoint || undefined}
          className="size-2.5 rounded-full border border-white bg-neutral-500 ring-1 ring-neutral-400/65 group-disabled/port:opacity-45 group-hover/port:bg-sky-700 data-[selected]:bg-sky-700 dark:border-neutral-900 dark:bg-neutral-300 dark:ring-neutral-500 dark:group-hover/port:bg-sky-300 dark:data-[selected]:bg-sky-300"
        />
      </button>
    );
  });
}
