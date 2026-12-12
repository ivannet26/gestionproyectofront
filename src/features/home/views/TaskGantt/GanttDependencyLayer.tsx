import { useId, useMemo, useRef } from "react";
import type { ConnectionRow } from "./useGanttConnection";
import type { GanttLinkRoute } from "./ganttDependencyRouting";
import { useGanttLinkInteraction } from "./useGanttLinkInteraction";

interface Model {
  routes: GanttLinkRoute[];
  rows: ConnectionRow[];
  width: number;
  height: number;
  header: number;
  activeTask: number | null;
  gesturing: boolean;
  canRemove: boolean;
  onInspect: (source: number, target: number) => void;
  onRemove: (source: number, target: number) => void;
}
export default function GanttDependencyLayer({ model: m }: { model: Model }) {
  const svg = useRef<SVGSVGElement>(null),
    id = useId().replaceAll(":", "");
  const interaction = useGanttLinkInteraction(m.routes, svg);
  const permitted = useMemo(
    () =>
      new Set(
        m.rows
          .filter((row) => row.task.permissions.dependencies)
          .map((row) => row.task.id),
      ),
    [m.rows],
  );
  const canRemove = (route: GanttLinkRoute) =>
    m.canRemove &&
    permitted.has(route.edge.predecessor.id) &&
    permitted.has(route.edge.successor.id);
  const active =
    !m.gesturing &&
    m.routes.find((route) => route.edge.id === interaction.active?.id);
  return (
    <>
      <svg
        ref={svg}
        className="gm-gantt-links pointer-events-none absolute overflow-hidden"
        width={m.width}
        height={m.height}
        style={{ top: m.header }}
        aria-label="Dependencias: origen requisito y destino condicionado"
      >
        <defs>
          {[false, true].map((selected) => (
            <marker
              key={String(selected)}
              id={selected ? id + "-active" : id}
              markerUnits="userSpaceOnUse"
              markerWidth="6"
              markerHeight="6"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path
                d="M0 0.5L6 3L0 5.5Z"
                className={
                  selected
                    ? "fill-neutral-800 dark:fill-neutral-100"
                    : "fill-neutral-500/80 dark:fill-neutral-400/80"
                }
              />
            </marker>
          ))}
          <clipPath id={id + "-hit"} clipPathUnits="userSpaceOnUse">
            <path
              clipRule="evenodd"
              d={
                `M0,0H${m.width}V${m.height}H0Z` +
                m.rows
                  .filter((row) => row.geometry.real)
                  .map(({ geometry: bar }) => {
                    const left = Math.max(0, bar.displayLeft ?? 0),
                      right = Math.min(m.width, bar.displayRight ?? 0),
                      top = Math.max(0, bar.y - 12),
                      bottom = Math.min(m.height, bar.y + 12);
                    return right > left && bottom > top
                      ? `M${left},${top}H${right}V${bottom}H${left}Z`
                      : "";
                  })
                  .join("")
              }
            />
          </clipPath>
        </defs>
        <g
          visibility={m.gesturing ? "hidden" : undefined}
          clipPath={`url(#${id}-hit)`}
        >
          {m.routes.map((route) => (
            <path
              key={route.edge.id}
              data-gantt-link-hit={route.edge.id}
              className="cursor-pointer"
              d={route.path}
              fill="none"
              stroke="transparent"
              strokeWidth="14"
              pointerEvents="stroke"
              aria-hidden="true"
              onClick={() =>
                m.onInspect(route.edge.predecessor.id, route.edge.successor.id)
              }
            >
              <title>
                {route.edge.predecessor.name} → {route.edge.successor.name} ·{" "}
                {route.edge.type ?? "Legado informativo"}
              </title>
            </path>
          ))}
        </g>
        {m.routes.map((route) => (
          <path
            key={route.edge.id}
            data-gantt-link={route.edge.id}
            data-dependency-type={route.edge.type ?? "legacy"}
            className="gm-gantt-link pointer-events-none fill-none stroke-current stroke-[1.25] [strokeLinecap:round] [strokeLinejoin:round] text-neutral-500/80 focus-visible:[stroke-dasharray:5_2] motion-safe:transition-colors! motion-safe:duration-100! outline-none! data-[active]:text-neutral-800 dark:text-neutral-400/80 dark:data-[active]:text-neutral-100"
            data-active={active === route || undefined}
            data-related={
              active === route ||
              m.activeTask === route.edge.predecessor.id ||
              m.activeTask === route.edge.successor.id ||
              undefined
            }
            d={route.path}
            markerEnd={`url(#${active === route ? id + "-active" : id})`}
            role="button"
            tabIndex={0}
            aria-label={`${route.edge.predecessor.name} → ${route.edge.successor.name} · ${route.edge.type ?? "Legado informativo"}`}
            onFocus={() => interaction.focus(route)}
            onBlur={(event) => interaction.blur(event.relatedTarget)}
            onKeyDown={(event) => {
              if (
                canRemove(route) &&
                ["Delete", "Backspace"].includes(event.key)
              ) {
                event.preventDefault();
                interaction.clear();
                m.onRemove(route.edge.predecessor.id, route.edge.successor.id);
              }
              if (["Enter", " "].includes(event.key)) {
                event.preventDefault();
                m.onInspect(route.edge.predecessor.id, route.edge.successor.id);
              }
            }}
          >
            <title>
              {route.edge.predecessor.name} → {route.edge.successor.name} ·{" "}
              {route.edge.type ?? "Legado informativo"}
            </title>
          </path>
        ))}
        {active && interaction.active && canRemove(active) && (
          <g clipPath={`url(#${id}-hit)`}>
            <foreignObject
              x={interaction.active.point.x - 12}
              y={interaction.active.point.y - 12}
              width="24"
              height="24"
            >
              <button
                type="button"
                data-remove-link={active.edge.id}
                aria-label={`Retirar dependencia ${active.edge.predecessor.name} → ${active.edge.successor.name} · ${active.edge.type ?? "Legado informativo"}`}
                className="gm-gantt-remove-link pointer-events-auto grid size-6 cursor-pointer place-items-center rounded-full bg-transparent focus-visible:outline-2"
                onBlur={(event) => interaction.blur(event.relatedTarget)}
                onClick={() => {
                  interaction.clear();
                  m.onRemove(
                    active.edge.predecessor.id,
                    active.edge.successor.id,
                  );
                }}
              >
                <span
                  aria-hidden="true"
                  className="grid size-4 place-items-center rounded-full bg-red-700 text-xs leading-none text-neutral-100 dark:bg-red-600"
                >
                  ×
                </span>
              </button>
            </foreignObject>
          </g>
        )}
      </svg>
    </>
  );
}
