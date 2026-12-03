import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import FolderIcon from "../../../shared/icons/FolderIcon";
import ListIcon from "../../../shared/icons/nav/ListIcon";
import XIcon from "../../../shared/icons/actions/XIcon";
import type { Favorite } from "../../../core/services/quickTaskService";

const keyOf = (f: Favorite) => f.project_id + ":" + f.task_id;
function Chip({
  item,
  remove,
}: {
  item: Favorite;
  remove: (f: Favorite) => void;
}) {
  const Icon = item.task_id ? ListIcon : FolderIcon;
  return (
    <div className="inline-flex h-7 shrink-0 items-center rounded-md text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800">
      <Link
        data-task-id={item.task_id ?? undefined}
        data-project-id={item.project_id}
        className="flex min-w-0 items-center gap-1 px-1"
        title={item.name}
        to={`/proyectos/${item.project_id}${item.task_id ? "?vista=lista&tarea=" + item.task_id : ""}`}
      >
        <Icon className="size-4 shrink-0" />
        <span className="max-w-36 truncate">{item.name}</span>
      </Link>
      <button
        type="button"
        className="grid size-6 shrink-0 cursor-pointer place-items-center opacity-0 hover:opacity-100 focus-visible:opacity-100"
        aria-label={`Quitar ${item.name} de favoritos`}
        onClick={() => remove(item)}
      >
        <XIcon className="size-3" />
      </button>
    </div>
  );
}
export default function FavoritesBar({
  items,
  remove,
}: {
  items: Favorite[];
  remove: (f: Favorite) => void;
}) {
  const [collapsed, setCollapsed] = useState(false),
    [open, setOpen] = useState(false),
    [count, setCount] = useState(0);
  const row = useRef<HTMLDivElement>(null),
    sample = useRef<HTMLDivElement>(null),
    overflow = useRef<HTMLButtonElement>(null),
    more = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const container = row.current,
      meter = sample.current;
    if (!container || !meter) return;
    const measure = () => {
      const widths = Array.from(
        meter.children,
        (el) => el.getBoundingClientRect().width,
      );
      let space = container.clientWidth;
      if (widths.reduce((a, b) => a + b, 0) > space) space -= 32;
      let n = 0;
      for (const width of widths) {
        if (width > space) break;
        space -= width;
        n++;
      }
      setCount(n);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(meter);
    measure();
    return () => observer.disconnect();
  }, [items, collapsed]);
  useLayoutEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!more.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <nav
      aria-label="Favoritos"
      className="relative flex shrink-0 items-start border-b border-neutral-200 px-2 text-neutral-700 dark:border-neutral-700 dark:text-neutral-200"
    >
      <button
        className="w-6 shrink-0 cursor-pointer text-xs"
        aria-label={collapsed ? "Mostrar favoritos" : "Plegar favoritos"}
        title={collapsed ? "Mostrar favoritos" : "Plegar favoritos"}
        aria-expanded={!collapsed}
        onClick={() => {
          setCollapsed(!collapsed);
          setOpen(false);
        }}
      >
        {collapsed ? "⌄" : "⌃"}
      </button>
      {!collapsed && (
        <div ref={row} className="flex h-7 min-w-0 flex-1 items-center">
          <div
            aria-hidden="true"
            inert
            className="invisible absolute h-0 w-0 overflow-hidden"
          >
            <div ref={sample} className="flex w-max">
              {items.map((i) => (
                <Chip key={keyOf(i)} item={i} remove={remove} />
              ))}
            </div>
          </div>
          {items.slice(0, count).map((i) => (
            <Chip key={keyOf(i)} item={i} remove={remove} />
          ))}
          {count < items.length && (
            <div
              ref={more}
              className="ml-auto"
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setOpen(false);
                  overflow.current?.focus();
                }
              }}
            >
              <button
                ref={overflow}
                aria-label="Más favoritos"
                aria-expanded={open}
                className="w-8 cursor-pointer"
                onClick={() => setOpen(!open)}
              >
                »
              </button>
              {open && (
                <div
                  className="absolute right-1 top-full z-50 grid max-h-72 overflow-y-auto rounded-md border border-neutral-300 bg-white p-1 dark:border-neutral-600 dark:bg-neutral-900"
                  onClick={(e) => {
                    if ((e.target as Element).closest("a")) setOpen(false);
                  }}
                >
                  {items.slice(count).map((i) => (
                    <Chip key={keyOf(i)} item={i} remove={remove} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
