import TrashIcon from "../../../shared/icons/actions/TrashIcon";
import StarIcon from "../../../shared/icons/StarIcon";
import EditIcon from "../../../shared/icons/actions/EditIcon";
import RelationIcon from "../../../shared/icons/RelationIcon";
import CalendarIcon from "../../../shared/icons/CalendarIcon";

const item =
  "flex w-full cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-neutral-100 disabled:cursor-default disabled:opacity-45 dark:hover:bg-neutral-800";
const field =
  "w-full rounded border border-neutral-300 bg-transparent px-2 py-1.5 dark:border-neutral-600";
import { useQuickTaskDialog, type DialogActions } from "./useQuickTaskDialog";
export default function QuickTaskDialog(props: DialogActions) {
  const { favorite, onClose } = props;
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
    toggleFavorite,
    message,
  } = useQuickTaskDialog(props);
  return (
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
      className="fixed inset-auto m-0 max-h-[calc(100dvh-8px)] w-64 max-w-[calc(100vw-8px)] overflow-auto overscroll-contain rounded-md border border-neutral-300 bg-white p-1 text-xs text-neutral-800 backdrop:bg-transparent dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-200"
    >
      {mode !== "menu" && (
        <h2 className="px-2 py-1.5 text-sm font-medium">{title}</h2>
      )}
      {mode === "menu" && (
        <fieldset disabled={busy}>
          <button className={item} disabled={!task} onClick={toggleFavorite}>
            <StarIcon className="size-4" />
            {favorite ? "Quitar de favoritos" : "Marcar como favorito"}
          </button>
          <button
            className={item}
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
            className={item}
            disabled={
              !task?.permissions.relations && !task?.permissions.dependencies
            }
            onClick={() => setMode("relations")}
          >
            <RelationIcon className="size-4" />
            Relaciones
          </button>
          <button
            className={item}
            disabled={
              !task?.permissions.edit || (!task.start_date && !task.due_date)
            }
            onClick={() => setMode("unschedule")}
          >
            <CalendarIcon className="size-4" />
            Desprogramar
          </button>
          <button
            className={item}
            disabled={!task?.permissions.edit || !task.quick_revision}
            onClick={() => setMode("archive")}
          >
            <TrashIcon className="size-4" />
            Eliminar
          </button>
        </fieldset>
      )}
      {mode === "relations" && (
        <>
          <button
            className={item}
            disabled={!task?.permissions.dependencies}
            onClick={() => pick("blocks")}
          >
            Esta tarea bloquea…
          </button>
          <button
            className={item}
            disabled={!task?.permissions.dependencies}
            onClick={() => pick("blocked_by")}
          >
            Esta tarea está bloqueada por…
          </button>
          <button
            className={item}
            disabled={!task?.permissions.relations}
            onClick={() => pick("custom", "", true)}
          >
            Crear relación
          </button>
          {options.data?.map((n) => (
            <button key={n} className={item} onClick={() => pick("custom", n)}>
              {n}
            </button>
          ))}
        </>
      )}
      {mode === "picker" && (
        <fieldset disabled={busy} className="grid gap-1 p-1">
          {newType && (
            <input
              className={field}
              name="relation_name"
              autoComplete="off"
              aria-label="Nombre de la relación"
              placeholder="Nombre de la relación"
              maxLength={70}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
            />
          )}
          <input
            className={field}
            name="task_search"
            autoComplete="off"
            aria-label="Buscar tarea"
            placeholder="Buscar tarea…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="max-h-52 overflow-y-auto">
            {candidates?.map((t) => (
              <button
                className={item}
                key={t.id}
                disabled={kind === "custom" && !custom.trim()}
                onClick={() => link(t.id)}
              >
                {t.name}
              </button>
            ))}
            {results.hasNextPage && (
              <button
                className={item}
                disabled={results.isFetchingNextPage}
                onClick={() => void results.fetchNextPage()}
              >
                Ver más
              </button>
            )}
            {candidates?.length === 0 && (
              <p className="p-2">Sin coincidencias</p>
            )}
          </div>
        </fieldset>
      )}
      {["rename", "unschedule", "archive"].includes(mode) && task && (
        <form
          className="grid gap-2 p-2"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          {mode === "rename" ? (
            <input
              className={field}
              value={name}
              maxLength={180}
              required
              name="task_name"
              autoComplete="off"
              aria-label="Nombre de tarea"
              onChange={(e) => setName(e.target.value)}
            />
          ) : (
            <p className="break-words">
              {mode === "archive" ? `¿Eliminar «${task.name}»? Podrás deshacerlo durante 10 segundos.` : task.name}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={busy} onClick={onClose}>
              Cancelar
            </button>
            <button
              className="rounded bg-neutral-700 px-2 py-1 text-neutral-100 disabled:opacity-50"
              disabled={busy || (mode === "rename" && !name.trim())}
            >
              {mode === "rename" ? "Guardar" : mode === "archive" ? "Eliminar" : "Desprogramar"}
            </button>
          </div>
        </form>
      )}
      {message && (
        <p role="alert" className="p-2 text-red-700 dark:text-red-300">
          {message}
        </p>
      )}
    </dialog>
  );
}
