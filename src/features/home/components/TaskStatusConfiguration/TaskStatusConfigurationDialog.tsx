import Modal from "../../../../shared/components/Modal/Modal";
import Button from "../../../../shared/components/Button/Button";
import Select from "../../../../shared/components/Select/Select";
import PlusIcon from "../../../../shared/icons/actions/PlusIcon";
import TrashIcon from "../../../../shared/icons/actions/TrashIcon";
import { getIcon } from "../../../../shared/icons/icon-catalog";
import type { ProyectoEstado } from "../../../../core/interfaces/project.interface";
import type { Project } from "../../../../core/interfaces/task.interface";
import { TaskStatusSkeleton } from "./TaskStatusConfiguration";
import {
  colorPalette,
  templates,
  useTaskStatusConfiguration,
} from "./useTaskStatusConfiguration";
import GripIcon from "../../../../shared/icons/actions/GripIcon";

export default function TaskStatusConfigurationDialog({
  project,
  onClose,
  onConfigured,
}: {
  project?: Project;
  onClose: () => void;
  onConfigured?: (estados: ProyectoEstado[]) => void;
}) {
  const {
    draft,
    grouped,
    loading,
    busy,
    templateId,
    adding,
    addingName,
    setAddingName,
    colorPickerKey,
    setColorPickerKey,
    removedWithTasks,
    replacements,
    missingReassignments,
    applyTemplate,
    updateReplacement,
    openAdd,
    closeAdd,
    updateName,
    updateColor,
    addState,
    removeState,
    save,
  } = useTaskStatusConfiguration(project, onClose, onConfigured);

  const activeTemplate = templates.find((t) => t.id === templateId);

  return (
    <Modal
      title={`Modifica los estados de  ${project?.name}`}
      onClose={onClose}
      busy={busy}
      compact
    >
      <div className="flex min-h-0 flex-1">
        <aside className="flex min-w-0 flex-2 flex-col gap-4 overflow-y-auto border-r border-neutral-200 p-4 dark:border-neutral-800">
          <label className="grid gap-1.5">
            <span className="text-xs font-medium text-neutral-700 dark:text-neutral-200">
              Plantilla de estados
            </span>
            <Select
              value={templateId}
              disabled={loading || busy}
              onChange={(e) => applyTemplate(e.target.value)}
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
            {activeTemplate && (
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {activeTemplate.description}
              </span>
            )}
          </label>

          {removedWithTasks.length > 0 && (
            <div className="grid gap-3 rounded-lg border border-amber-200 p-3 dark:border-amber-900/60">
              <div className="grid gap-0.5">
                <span className="text-xs font-medium text-amber-800 dark:text-amber-200">
                  Reasignación requerida
                </span>
                <span className="text-xs text-amber-700 dark:text-amber-300">
                  Elige a qué estado mover las tareas de los estados que se
                  eliminarán.
                </span>
              </div>
              <div className="grid gap-2">
                {removedWithTasks.map((item) => (
                  <label key={item.id} className="grid gap-1">
                    <span className="flex items-center justify-between gap-2 text-xs text-neutral-700 dark:text-neutral-200">
                      <span className="truncate font-medium">
                        {item.nombre}
                      </span>
                      <span className="shrink-0 text-neutral-500 dark:text-neutral-400">
                        {item.task_count}{" "}
                        {item.task_count === 1 ? "tarea" : "tareas"}
                      </span>
                    </span>
                    <Select
                      value={replacements[String(item.id)] ?? ""}
                      onChange={(e) =>
                        updateReplacement(item.id, e.target.value)
                      }
                    >
                      <option value="">Selecciona destino</option>
                      {draft.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.nombre.trim() || "Sin nombre"}
                        </option>
                      ))}
                    </Select>
                  </label>
                ))}
              </div>
            </div>
          )}
        </aside>

        <div className="flex min-h-120 min-w-0 flex-4 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {loading ? (
              <TaskStatusSkeleton />
            ) : (
              <div className="grid gap-5">
                {grouped.map((category) => (
                  <section key={category.value} className="grid gap-2">
                    <div className="px-3 flex items-center justify-between gap-2">
                      <h3 className=" text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        {category.label}
                      </h3>
                      <button
                        type="button"
                        onClick={() => openAdd(category.value)}
                        className="inline-flex items-center justify-center rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                      >
                        <PlusIcon className="size-3.5" />
                      </button>
                    </div>

                    <div className="grid gap-1.5">
                      {category.items.map((state) => {
                        const Icon = getIcon(state.icono);
                        const isLast = category.items.length <= 1;
                        return (
                          <div key={state.key} className="grid gap-1">
                            <div className="flex h-8 items-center gap-1 rounded-lg border border-neutral-200 px-2.5 dark:border-neutral-800">
                              <GripIcon className="size-4 shrink-0 cursor-grab text-neutral-400 dark:text-neutral-500" />
                              <button
                                type="button"
                                onClick={() =>
                                  setColorPickerKey(
                                    colorPickerKey === state.key
                                      ? null
                                      : state.key,
                                  )
                                }
                                style={{ color: state.color }}
                                className="inline-flex shrink-0 items-center justify-center rounded p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                              >
                                <Icon className="size-4" fill />
                              </button>
                              <input
                                value={state.nombre}
                                maxLength={60}
                                onChange={(e) =>
                                  updateName(state.key, e.target.value)
                                }
                                className="min-w-0 flex-1 bg-transparent text-xs uppercase text-neutral-800 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
                                placeholder="Nombre del estado"
                              />
                              {state.taskCount > 0 && (
                                <span className="shrink-0 text-xs text-neutral-400 dark:text-neutral-500">
                                  {state.taskCount}
                                </span>
                              )}
                              <button
                                type="button"
                                title={
                                  isLast
                                    ? "Conserva al menos un estado por categoría"
                                    : undefined
                                }
                                disabled={isLast || busy}
                                onClick={() => removeState(state.key)}
                                className="inline-flex shrink-0 items-center justify-center rounded p-1 text-neutral-400 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30 dark:text-neutral-500 dark:hover:text-red-400"
                              >
                                <TrashIcon className="size-4" />
                              </button>
                            </div>

                            {colorPickerKey === state.key && (
                              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-neutral-200 p-2 dark:border-neutral-800">
                                {colorPalette.map((color) => (
                                  <button
                                    key={color}
                                    type="button"
                                    onClick={() =>
                                      updateColor(state.key, color)
                                    }
                                    style={{ backgroundColor: color }}
                                    className={`size-5 rounded-full ${state.color === color ? "ring-2 ring-neutral-500 ring-offset-1" : ""}`}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {adding === category.value ? (
                      <div className="flex h-8 items-center gap-2 rounded-lg border border-dashed border-neutral-300 px-2.5 dark:border-neutral-700">
                        <input
                          value={addingName}
                          maxLength={60}
                          autoFocus
                          onChange={(e) => setAddingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") addState(category.value);
                            if (e.key === "Escape") closeAdd();
                          }}
                          onBlur={() =>
                            addingName.trim()
                              ? addState(category.value)
                              : closeAdd()
                          }
                          placeholder="Nombre del estado"
                          className="ml-6 min-w-0 flex-1 bg-transparent text-xs text-neutral-800 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openAdd(category.value)}
                        className="flex h-8 w-full items-center gap-2 rounded-lg border border-dashed border-neutral-300 px-2.5 text-left text-xs text-neutral-500 hover:text-neutral-700 dark:border-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200"
                      >
                        <PlusIcon className="ml-6 size-4 shrink-0" />
                        <span>Añadir estado</span>
                      </button>
                    )}
                  </section>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-neutral-200 px-5 py-3 dark:border-neutral-800">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={busy}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={save}
              disabled={busy || loading || missingReassignments}
            >
              {busy ? "Guardando…" : "Guardar cambios"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
