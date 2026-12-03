import { useEffect, useRef, useState } from "react";
import SearchIcon from "../../../../shared/icons/actions/SearchIcon";
import Input from "../../../../shared/components/Input/Input";

export default function TaskSearchFilter({
  value,
  onChange,
  mode = "input",
}: {
  value: string;
  onChange: (value: string) => void;
  mode?: "input" | "button";
}) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handle(event: MouseEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  if (mode === "input") {
    return (
      <div className="relative flex min-w-0 items-center">
        <SearchIcon className="pointer-events-none absolute left-2.5 size-4 text-neutral-400" />
        <Input
          type="search"
          placeholder="Buscar tareas…"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-48 pl-8"
        />
      </div>
    );
  }

  return (
    <div ref={container} className="relative">
      {open ? (
        <div className="relative flex w-64 items-center">
          <SearchIcon className="pointer-events-none absolute left-2.5 size-4 text-neutral-400" />
          <Input
            autoFocus
            type="search"
            placeholder="Buscar tareas…"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="pl-8 pr-7"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-1.5 cursor-pointer rounded p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <span className="text-xs leading-none">×</span>
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buscar tareas"
          className={`inline-flex cursor-pointer items-center justify-center rounded-md p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 ${
            value
              ? "text-violet-700 dark:text-violet-300"
              : "text-neutral-500 dark:text-neutral-400"
          }`}
        >
          <SearchIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
