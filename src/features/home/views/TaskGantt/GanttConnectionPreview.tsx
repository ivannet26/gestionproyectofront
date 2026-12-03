import { createPortal } from "react-dom";
import type { ConnectionRow, useGanttConnection } from "./useGanttConnection";

interface Props {
  draft: NonNullable<ReturnType<typeof useGanttConnection>["draft"]>;
  rows: ConnectionRow[];
  header: number;
  hintHost: HTMLSpanElement | null;
}

export default function GanttConnectionPreview({ draft, rows, header, hintHost }: Props) {
  const origin = rows.find(row => row.task.id === draft.source)?.geometry;
  const x = draft.side === "start" ? origin?.startConnector : origin?.endConnector;
  const y = draft.side === "start" ? origin?.startConnectorY : origin?.endConnectorY;
  const pointerY = draft.y - header;
  return <>
    {hintHost && createPortal(
      <span className="truncate">{draft.target ? "Suelta para vincular" : "Conecta con otra tarea"}</span>,
      hintHost,
    )}
    {origin && x != null && (
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full">
        <path
          className="gm-gantt-link-preview fill-none stroke-sky-700 stroke-[1.5] [stroke-dasharray:5_3] dark:stroke-sky-300"
          d={`M${x},${y}L${draft.x},${pointerY}`}
        />
        {!draft.target && <circle cx={draft.x} cy={pointerY} r="3" className="fill-sky-600 stroke-white dark:fill-sky-300 dark:stroke-neutral-900" />}
      </svg>
    )}
  </>;
}
