import { useEffect, useId, useRef } from "react";
import type { ChangeEvent } from "react";
import Button from "../../../shared/components/Button/Button";
import Textarea from "../../../shared/components/Textarea/Textarea";
import FolderIcon from "../../../shared/icons/FolderIcon";
import XIcon from "../../../shared/icons/actions/XIcon";
import type { Project } from "../../../core/interfaces/task.interface";
import { usePanel } from "../hooks/usePanel";
import ProjectPanelProperties from "./ProjectPanelProperties";

export default function ProjectPanel({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const panel = usePanel(project, onClose);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement;
    element.showModal();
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
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        onCancel={(e) => {
          e.preventDefault();
          onClose();
        }}
      >
        <aside className="my-2 mr-2 ms-auto flex h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-lg flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
            <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <FolderIcon className="size-4 shrink-0" fill={false} />
              <h2
                id={titleId}
                className="m-0 text-xs font-normal text-neutral-500 dark:text-neutral-400"
              >
                Configuración del proyecto
              </h2>
            </div>
            <button
              type="button"
              aria-label="Cerrar"
              disabled={panel.submitting}
              onClick={onClose}
              className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100 disabled:opacity-50 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              <XIcon className="size-4" />
            </button>
          </header>

          <form
            onSubmit={panel.handleSubmit}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5 scrollbar-none">
              <div className="space-y-1.5">
                <input
                  value={panel.name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    panel.setName(e.target.value)
                  }
                  placeholder="Nombre del proyecto"
                  className="-mx-2 w-[calc(100%+1rem)] rounded-md border border-transparent bg-transparent px-2 py-1 text-lg font-medium text-neutral-800 placeholder:text-neutral-400 hover:bg-neutral-50 focus:border-neutral-300 focus:bg-white focus:outline-none dark:text-neutral-100 dark:hover:bg-neutral-800/50 dark:focus:border-neutral-700 dark:focus:bg-neutral-900"
                />
                <p className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                  Proyecto #{project.id}
                </p>
              </div>

              <ProjectPanelProperties
                project={project}
                areaId={panel.areaId}
                onAreaChange={panel.setAreaId}
                endDate={panel.endDate}
                onEndDateChange={panel.setEndDate}
                areas={panel.areas}
                areasLoading={panel.areasLoading}
              />

              <div className="space-y-2">
                <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                  Descripción
                </span>
                <Textarea
                  rows={4}
                  value={panel.description}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                    panel.setDescription(e.target.value)
                  }
                  placeholder="Objetivos y alcance del proyecto"
                  className="border-neutral-200/80 bg-neutral-50/50 focus:bg-white dark:border-neutral-800 dark:bg-neutral-800/30 dark:focus:bg-neutral-900"
                />
              </div>

              {project.requirements?.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                    Requisitos
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {project.requirements.map((req) => (
                      <span
                        key={req.id}
                        className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                      >
                        {req.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-neutral-200 px-5 py-3 dark:border-neutral-800">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {panel.isDirty ? "Cambios sin guardar" : "Sin cambios"}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  disabled={panel.submitting}
                  onClick={onClose}
                >
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  disabled={panel.submitting || !panel.isDirty}
                >
                  {panel.submitting ? "Guardando…" : "Guardar"}
                </Button>
              </div>
            </footer>
          </form>
        </aside>
      </dialog>
    </div>
  );
}
