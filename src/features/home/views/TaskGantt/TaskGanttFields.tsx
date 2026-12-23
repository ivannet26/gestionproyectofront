import { useLayoutEffect, useRef, useState } from "react";
import type { useGanttLayout } from "./useGanttLayout";
import { ganttColumnChoices, ganttNameColumn } from "./ganttColumns";
import XIcon from "../../../../shared/icons/actions/XIcon";
import SearchIcon from "../../../../shared/icons/actions/SearchIcon";
import { GanttIconButton } from "./GanttControl";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es");

export default function TaskGanttFields({
  layout,
  onClose,
}: {
  layout: Pick<ReturnType<typeof useGanttLayout>, "visible" | "toggle">;
  onClose: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const query = normalize(search.trim());
  const showName = normalize(ganttNameColumn.label).includes(query);
  const fields = ganttColumnChoices.filter((field) =>
    normalize(field.label).includes(query),
  );
  useLayoutEffect(() => input.current?.focus({ preventScroll: true }), []);
  return (
    <aside
      id="gantt-fields-panel"
      role="dialog"
      aria-labelledby="gantt-fields-title"
      className="gm-gantt-fields flex w-48 max-w-[45%] flex-none min-w-0 flex-col border-l border-neutral-200 bg-white text-xs text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
    >
      <header className="flex items-center justify-between border-b border-neutral-200 px-3 py-2 dark:border-neutral-700">
        <h3
          id="gantt-fields-title"
          className="m-0 text-sm font-medium text-neutral-900 dark:text-neutral-100"
        >
          Campos
        </h3>
        <GanttIconButton label="Cerrar campos" onClick={onClose}>
          <XIcon className="size-4" />
        </GanttIconButton>
      </header>
      <div className="relative mx-3 my-4">
        <label className="sr-only" htmlFor="gantt-field-search">
          Buscar campos de tarea
        </label>
        <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-neutral-500 dark:text-neutral-400" />
        <input
          id="gantt-field-search"
          ref={input}
          name="gantt_field_search"
          type="search"
          autoComplete="off"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar campos…"
          className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-1.5 pl-8 pr-2 text-xs placeholder:text-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:placeholder:text-neutral-400"
        />
      </div>
      <div className="grid content-start gap-0.5 overflow-y-auto overscroll-contain px-2 pb-3">
        {showName && (
          <div className="flex items-center gap-2 rounded-lg px-2 py-2">
            <ganttNameColumn.icon className="size-4 text-neutral-500 dark:text-neutral-400" />
            <span className="flex-1">Nombre</span>
            <span className="rounded bg-neutral-100 px-1.5 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              <span aria-hidden="true">Fijo</span>
              <span className="sr-only">Siempre visible</span>
            </span>
          </div>
        )}
        {fields.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            role="switch"
            aria-checked={layout.visible.has(id)}
            className="group flex items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-neutral-100 focus-visible:-outline-offset-2! dark:hover:bg-neutral-800"
            onClick={() => layout.toggle(id)}
          >
            <Icon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
            <span className="mr-2 flex-1">{label}</span>
            <span
              aria-hidden="true"
              className="inline-flex w-7 shrink-0 rounded-full border border-neutral-400 bg-neutral-100 p-0.5 group-aria-checked:border-sky-700 group-aria-checked:bg-sky-700 dark:border-neutral-500 dark:bg-neutral-800 dark:group-aria-checked:border-sky-400 dark:group-aria-checked:bg-sky-400"
            >
              <span className="size-2.5 rounded-full bg-neutral-500 group-aria-checked:translate-x-3 group-aria-checked:bg-neutral-50 dark:bg-neutral-400 dark:group-aria-checked:bg-neutral-900" />
            </span>
          </button>
        ))}
        {!showName && fields.length === 0 && (
          <p
            role="status"
            className="px-2 py-2 text-neutral-600 dark:text-neutral-400"
          >
            No hay campos que coincidan.
          </p>
        )}
      </div>
    </aside>
  );
}
