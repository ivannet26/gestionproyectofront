import { useEffect, useRef, useState } from "react";
import type { TaskFieldView } from "../types";
import { themeColor } from "../../../../../utils/themePresentation";
import TaskStateBadge from "../../../../../../../shared/components/TaskStateBadge/TaskStateBadge";
import { getIcon } from "../../../../../../../shared/icons/icon-catalog";

export default function TaskStateCell({ view }: { view: TaskFieldView }) {
  const { task, project, onState } = view;
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (!container.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const estados = [...(project.estados ?? [])].sort(
    (a, b) => a.orden - b.orden || a.id - b.id,
  );
  const current =
    estados.find((item) => item.id === task.estado_id) ?? task.estado ?? null;

  return (
    <td className="h-10">
      <div ref={container} className="relative h-full w-full">
        <button
          type="button"
          disabled={!task.permissions.state}
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-full w-full items-center gap-1.5 rounded-md border border-transparent px-2 text-xs hover:border-neutral-300 disabled:cursor-default dark:hover:border-neutral-700"
        >
          <TaskStateBadge
            name={current?.nombre ?? task.state_name}
            icon={current?.icono ?? task.state_tema?.icono}
            color={current?.color ?? task.state_tema?.color}
          />
        </button>

        {open && (
          <div className="popup absolute left-0 top-full mt-1 min-w-44">
            {estados.length > 0
              ? estados.map((estado) => {
                  const StateItemIcon = getIcon(estado.icono);
                  return (
                    <button
                      key={estado.id}
                      type="button"
                      onClick={() => {
                        void onState(task, { estado_id: estado.id });
                        setOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <span
                        className="inline-flex shrink-0"
                        style={{ color: estado.color }}
                      >
                        <StateItemIcon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {estado.nombre}
                      </span>
                    </button>
                  );
                })
              : project.task_states.states.map((state) => {
                  const stateTone = themeColor(state.tema?.color);
                  const StateItemIcon = getIcon(state.tema?.icono);
                  const numericId = Number(state.code);

                  return (
                    <button
                      key={state.code}
                      type="button"
                      onClick={() => {
                        void onState(
                          task,
                          Number.isFinite(numericId) && numericId > 0
                            ? { estado_id: numericId }
                            : { state_code: state.code },
                        );
                        setOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <StateItemIcon className="size-4" fill />
                      <span
                        style={{
                          backgroundColor: stateTone ?? "transparent",
                        }}
                        className="h-2 w-2 rounded-full"
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {state.name}
                      </span>
                    </button>
                  );
                })}
          </div>
        )}
      </div>
    </td>
  );
}
