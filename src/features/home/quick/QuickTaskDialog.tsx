import { useEffect, useRef } from "react";
import StarIcon from "../../../shared/icons/StarIcon";
import EditIcon from "../../../shared/icons/actions/EditIcon";
import RelationIcon from "../../../shared/icons/RelationIcon";
import CalendarIcon from "../../../shared/icons/CalendarIcon";
import TrashIcon from "../../../shared/icons/actions/TrashIcon";
import ConfirmModal from "../../../shared/components/ConfirmModal/ConfirmModal";
import Button from "../../../shared/components/Button/Button";
import Input from "../../../shared/components/Input/Input";
import { useToast } from "../../../hooks/useToast";
import { useQuickTaskDialog, type DialogActions } from "./useQuickTaskDialog";

export default function QuickTaskDialog(props: DialogActions) {
  const { favorite, onClose } = props;
  const { addToast } = useToast();
  const last = useRef("");
  const {
    panel,
    title,
    mode,
    setMode,
    busy,
    task,
    options,
    results,
    candidates,
    pick,
    link,
    save,
    custom,
    setCustom,
    newType,
    kind,
    query,
    setQuery,
    name,
    setName,
    confirmingDelete,
    setConfirmingDelete,
    deleteCurrentTask,
    toggleFavorite,
    message,
  } = useQuickTaskDialog(props);

  useEffect(() => {
    if (!message || message === last.current) return;
    last.current = message;
    addToast({ icon: "error", title: "No se pudo completar la acción", message });
  }, [message, addToast]);

  return (
    <>
      <dialog
        ref={panel}
        aria-label={title}
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) onClose();
        }}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            !busy &&
            (e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom)
          )
            onClose();
        }}
        className="popup shadow-main inset-auto m-0 overflow-auto overscroll-contain backdrop:bg-transparent w-50"
      >
        <div className="flex flex-col gap-1">
          {mode !== "menu" && <h2 className="px-2 py-1.5 text-sm">{title}</h2>}

          {mode === "menu" && (
            <fieldset disabled={busy} className="flex flex-col gap-1">
              <button
                className={
                  favorite ? "badge badge-selected w-full" : "badge w-full"
                }
                disabled={!task}
                onClick={toggleFavorite}
              >
                <StarIcon className="size-4" />
                {favorite ? "Quitar de favoritos" : "Marcar como favorito"}
              </button>
              <button
                className="badge w-full"
                disabled={!task?.permissions.edit}
                onClick={() => {
                  setName(task!.name);
                  setMode("rename");
                }}
              >
                <EditIcon className="size-4" />
                Cambiar el nombre
              </button>
              <button
                className="badge w-full"
                disabled={
                  !task?.permissions.relations &&
                  !task?.permissions.dependencies
                }
                onClick={() => setMode("relations")}
              >
                <RelationIcon className="size-4" />
                Relaciones
              </button>
              <button
                className="badge w-full"
                disabled={
                  !task?.permissions.edit ||
                  (!task.start_date && !task.due_date)
                }
                onClick={() => setMode("unschedule")}
              >
                <CalendarIcon className="size-4" />
                Desprogramar
              </button>
              <button
                className="badge w-full"
                disabled={!task?.permissions.delete}
                onClick={() => setConfirmingDelete(true)}
              >
                <TrashIcon className="size-4" />
                Eliminar tarea
              </button>
            </fieldset>
          )}

          {mode === "relations" && (
            <div className="flex flex-col gap-1">
              <button
                className="badge w-full"
                disabled={!task?.permissions.dependencies}
                onClick={() => pick("blocks")}
              >
                Esta tarea bloquea…
              </button>
              <button
                className="badge w-full"
                disabled={!task?.permissions.dependencies}
                onClick={() => pick("blocked_by")}
              >
                Esta tarea está bloqueada por…
              </button>
              <button
                className="badge w-full"
                disabled={!task?.permissions.relations}
                onClick={() => pick("custom", "", true)}
              >
                Crear relación
              </button>
              {options.data?.map((n) => (
                <button
                  key={n}
                  className="badge w-full"
                  onClick={() => pick("custom", n)}
                >
                  <span className="truncate">{n}</span>
                </button>
              ))}
            </div>
          )}

          {mode === "picker" && (
            <fieldset disabled={busy} className="flex flex-col gap-1">
              {newType && (
                <Input
                  autoComplete="off"
                  aria-label="Nombre de la relación"
                  placeholder="Nombre de la relación"
                  maxLength={70}
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                />
              )}
              <Input
                autoComplete="off"
                aria-label="Buscar tarea"
                placeholder="Buscar tarea…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="grid max-h-52 grid-cols-1 gap-1 overflow-y-auto">
                {candidates?.map((t) => (
                  <button
                    className="badge w-full"
                    key={t.id}
                    disabled={kind === "custom" && !custom.trim()}
                    onClick={() => link(t.id)}
                  >
                    <span className="truncate">{t.name}</span>
                  </button>
                ))}
                {results.hasNextPage && (
                  <button
                    className="badge w-full"
                    disabled={results.isFetchingNextPage}
                    onClick={() => void results.fetchNextPage()}
                  >
                    Ver más
                  </button>
                )}
                {candidates?.length === 0 && (
                  <p className="px-2 py-1.5">Sin coincidencias</p>
                )}
              </div>
            </fieldset>
          )}

          {["rename", "unschedule"].includes(mode) && task && (
            <form
              className="grid gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void save();
              }}
            >
              {mode === "rename" ? (
                <Input
                  value={name}
                  maxLength={180}
                  required
                  autoComplete="off"
                  aria-label="Nombre de tarea"
                  onChange={(e) => setName(e.target.value)}
                />
              ) : (
                <p className="px-2 py-1.5">{task.name}</p>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={busy}
                  onClick={onClose}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={busy || (mode === "rename" && !name.trim())}
                >
                  {mode === "rename" ? "Guardar" : "Desprogramar"}
                </Button>
              </div>
            </form>
          )}


        </div>
      </dialog>

      {confirmingDelete && task && (
        <ConfirmModal
          title="Eliminar tarea"
          message={`Se eliminará "${task.name}" y sus subtareas, incluidas sus relaciones y dependencias. Podrás deshacerlo durante 10 segundos.`}
          confirmLabel="Eliminar"
          busy={busy}
          onClose={() => setConfirmingDelete(false)}
          onConfirm={() => void deleteCurrentTask()}
        />
      )}
    </>
  );
}
