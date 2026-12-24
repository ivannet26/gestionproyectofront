import { usePopup } from "../../../../../shared/task-popups/usePopup";
import TaskStateBadge from "../../../../../../../shared/components/TaskStateBadge/TaskStateBadge";
import type { TaskFieldView } from "../types";
import StatePopup from "../../../../../shared/task-popups/StatePopup/StatePopup";

export default function TaskStateCell({ view }: { view: TaskFieldView }) {
  const { task, project, onState } = view;
  const { open, setOpen, trigger, panel } = usePopup();
  const state = (project.estados ?? []).find(
    (item) => item.id === task.estado_id,
  );

  return (
    <td className="h-9">
      <div className="relative h-full w-full">
        <button
          ref={trigger}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-full w-full items-center rounded-lg border border-transparent px-2 text-xs text-neutral-700 hover:border-neutral-300 dark:text-neutral-300 dark:hover:border-neutral-700"
        >
          {state ? (
            <TaskStateBadge
              name={state.nombre}
              icon={state.icono}
              color={state.color}
            />
          ) : (
            <span className="text-neutral-500 dark:text-neutral-400">
              Sin estado
            </span>
          )}
        </button>
        {open && (
          <div ref={panel} className="fixed z-50">
            <StatePopup
              options={(project.estados ?? []).map((item) => ({
                key: String(item.id),
                name: item.nombre,
                icon: item.icono,
                color: item.color,
                category: item.categoria,
              }))}
              selectedKey={String(task.estado_id ?? "")}
              onSelect={(option) => {
                void onState(task, { estado_id: Number(option.key) });
                setOpen(false);
              }}
            />
          </div>
        )}
      </div>
    </td>
  );
}
