import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import type { GanttLinkRoute, RoutePoint } from "./ganttDependencyRouting";
import { ganttRouteSegments } from "./ganttRouteSegments";
import { closestGanttLink } from "./ganttLinkInteraction";

type ActiveLink = {
  id: string;
  path: string;
  point: RoutePoint;
  pointer?: RoutePoint;
};

function svgPoint(svg: SVGSVGElement, screen: RoutePoint) {
  const transform = svg.getScreenCTM();
  if (!transform) return null;
  const point = svg.createSVGPoint();
  point.x = screen.x;
  point.y = screen.y;
  return point.matrixTransform(transform.inverse());
}

export function useGanttLinkInteraction(routes: GanttLinkRoute[], svg: RefObject<SVGSVGElement | null>) {
  const geometry = useMemo(() => routes.map(route => ({ ...route, segments: ganttRouteSegments(route.points) })), [routes]);
  const [active, setActive] = useState<ActiveLink | null>(null);
  const selection = useRef<ActiveLink | null>(null);
  const latest = useRef(geometry);

  const publish = useCallback((value: ActiveLink | null) => {
    const previous = selection.current;
    selection.current = value;
    if (previous?.id === value?.id && previous?.path === value?.path &&
      (!value || previous && value.point.x === previous.point.x && value.point.y === previous.point.y)) return;
    setActive(value);
  }, []);

  const follow = useCallback((node: SVGSVGElement, pointer: RoutePoint, overButton = false) => {
    const point = svgPoint(node, pointer);
    if (!point) return;
    const previous = selection.current;
    const candidates = overButton ? latest.current.filter(route => route.edge.id === previous?.id) : latest.current;
    const found = closestGanttLink(candidates, point, previous?.id);
    if (found) publish({ id: found.route.edge.id, path: found.route.path, point: found.point, pointer });
    else if (!overButton) publish(null);
  }, [publish]);

  useLayoutEffect(() => {
    latest.current = geometry;
    const selected = selection.current;
    if (!selected) return;
    const route = geometry.find(item => item.edge.id === selected.id);
    if (!route) publish(null);
    else if (selected.path !== route.path) {
      if (selected.pointer && svg.current) follow(svg.current, selected.pointer);
      else publish({ id: route.edge.id, path: route.path, point: route.action });
    }
  }, [follow, geometry, publish, svg]);

  useEffect(() => {
    const node = svg.current, host = node?.closest(".gm-task-gantt");
    if (!node || !host) return;
    let frame = 0;
    const move = (event: Event) => {
      const pointer = event as PointerEvent, target = pointer.target;
      if (!(target instanceof Element)) return;
      cancelAnimationFrame(frame);
      const current = selection.current;
      const overButton = current !== null && target.closest("[data-remove-link]")?.getAttribute("data-remove-link") === current.id;
      if (overButton && !current?.pointer) return;
      if (!overButton && !target.closest("[data-gantt-link-hit]")) {
        if (current?.pointer) publish(null);
        return;
      }
      const screen = { x: pointer.clientX, y: pointer.clientY };
      frame = requestAnimationFrame(() => follow(node, screen, overButton));
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      if (selection.current?.pointer) publish(null);
    };
    host.addEventListener("pointermove", move, true);
    host.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(frame); host.removeEventListener("pointermove", move, true); host.removeEventListener("pointerleave", leave); };
  }, [follow, publish, svg]);

  function focus(route: GanttLinkRoute) {
    publish({ id: route.edge.id, path: route.path, point: route.action });
  }
  function blur(next: EventTarget | null) {
    if (!(next instanceof Element) || !next.closest("[data-remove-link],[data-gantt-link]")) publish(null);
  }
  return { active, focus, blur, clear: () => publish(null) };
}
