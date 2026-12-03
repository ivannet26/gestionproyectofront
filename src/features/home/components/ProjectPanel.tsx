import { useEffect, useId, useRef } from "react";
import type { ChangeEvent, ReactNode } from "react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import Button from "../../../shared/components/Button/Button";
import Input from "../../../shared/components/Input/Input";
import Select from "../../../shared/components/Select/Select";
import Textarea from "../../../shared/components/Textarea/Textarea";
import XIcon from "../../../shared/icons/actions/XIcon";
import type { Project } from "../../../core/interfaces/task.interface";
import { usePanel } from "../hooks/usePanel";

export default function ProjectPanel({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const {
    name,
    setName,
    description,
    setDescription,
    areaId,
    setAreaId,
    endDate,
    setEndDate,
    areas,
    areasLoading,
    submitting,
    handleSubmit,
  } = usePanel(project, onClose);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement;
    element.showModal();
    element.querySelector<HTMLElement>("input")?.focus({ preventScroll: true });
    return () => {
      element.close();
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus();
      }
    };
  }, []);

  return (
    <div className="bg-modal">
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
      >
        <aside className="ms-auto flex h-full w-full max-w-md flex-col overflow-hidden rounded-l-xl border-l border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
            <h2 id={titleId} className="m-0 text-sm font-medium">
              Gestionar proyecto
            </h2>
            <button
              type="button"
              aria-label="Cerrar"
              disabled={submitting}
              onClick={onClose}
              className="inline-flex cursor-pointer items-center justify-center rounded-full p-1.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-50 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              <XIcon className="size-4" />
            </button>
          </header>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
          >
            <div
              aria-busy={areasLoading}
              className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-5"
            >
              <div className="grid gap-1.5">
                <label
                  htmlFor="manage-project-name"
                  className="text-xs text-neutral-700 dark:text-neutral-100"
                >
                  Nombre del proyecto *
                </label>
                <Input
                  id="manage-project-name"
                  value={name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setName(e.target.value)
                  }
                  placeholder="Ej: Migración Cloud 2026"
                />
              </div>

              <div className="grid gap-1.5">
                <label
                  htmlFor="manage-project-description"
                  className="text-xs text-neutral-700 dark:text-neutral-100"
                >
                  Descripción
                </label>
                <Textarea
                  id="manage-project-description"
                  rows={4}
                  value={description}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                    setDescription(e.target.value)
                  }
                  placeholder="Objetivos y alcance del proyecto"
                />
              </div>

              <div className="grid gap-1.5">
                <label
                  htmlFor="manage-project-area"
                  className="text-xs text-neutral-700 dark:text-neutral-100"
                >
                  Área operativa *
                </label>
                {areasLoading ? (
                  <SkeletonTheme
                    baseColor="var(--skeleton-base)"
                    highlightColor="var(--skeleton-highlight)"
                  >
                    <Skeleton height={30} borderRadius={6} enableAnimation={false} />
                  </SkeletonTheme>
                ) : (
                  <Select
                    id="manage-project-area"
                    value={areaId ?? ""}
                    onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                      setAreaId(e.target.value ? Number(e.target.value) : null)
                    }
                  >
                    <option value="">Selecciona un área...</option>
                    {areas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name}
                      </option>
                    ))}
                  </Select>
                )}
              </div>

              <div className="grid gap-1.5">
                <label
                  htmlFor="manage-project-end-date"
                  className="text-xs text-neutral-700 dark:text-neutral-100"
                >
                  Fecha de finalización
                </label>
                <Input
                  id="manage-project-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEndDate(e.target.value)
                  }
                />
              </div>
            </div>

            <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-neutral-200 bg-neutral-100 px-5 py-3 dark:border-neutral-800 dark:bg-neutral-950/50">
              <Button
                variant="secondary"
                type="button"
                disabled={submitting}
                onClick={onClose}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Guardando…" : "Guardar cambios"}
              </Button>
            </footer>
          </form>
        </aside>
      </dialog>
    </div>
  );
}