import { createElement } from "react";
import type { TaskStatePayload } from "../../types";
import type { Project, Task } from "../../types";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import { usePopup } from "./usePopup";

export default function StatePopup({
  project,
  task,
  onState,
}: {
  project: Project;
  task: Task;
  onState: (task: Task, data: TaskStatePayload) => Promise<void>;
}) {
  const { panel, trigger, open, setOpen } = usePopup();
  const estados = [...(project.estados ?? [])].sort(
    (a, b) => a.orden - b.orden || a.id - b.id,
  );
  const current =
    estados.find((item) => item.id === task.estado_id) ?? task.estado ?? null;

  async function handleChange(estadoId: number) {
    try {
      await onState(task, { estado_id: estadoId });
      setOpen(false);
    } catch {
      return;
    }
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        title="Estado"
        disabled={!task.permissions.state || estados.length === 0}
        onClick={() => setOpen(!open)}
        className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-2 py-1 text-xs hover:bg-neutral-100 disabled:cursor-default disabled:opacity-50 dark:border-neutral-800 dark:hover:bg-neutral-800"
      >
        <span
          className="inline-flex shrink-0"
          style={current?.color ? { color: current.color } : undefined}
        >
          {createElement(getIcon(current?.icono), { className: "size-4" })}
        </span>
        {current && (
          <span className="truncate text-neutral-700 dark:text-neutral-200">
            {current.nombre}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panel}
          className="fixed z-50 w-72 max-w-full overflow-y-auto rounded-lg border border-neutral-200 bg-white p-2 text-xs text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
        >
          <div className="grid gap-1">
            {estados.map((estado) => (
              <button
                key={estado.id}
                type="button"
                onClick={() => void handleChange(estado.id)}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <span
                  className="inline-flex shrink-0"
                  style={{ color: estado.color }}
                >
                  {createElement(getIcon(estado.icono), {
                    className: "size-4",
                  })}
                </span>
                <span className="truncate">{estado.nombre}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
