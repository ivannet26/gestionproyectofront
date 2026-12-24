import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";

import DotsIcon from "../../../../../shared/icons/actions/DotsIcon";
import EditIcon from "../../../../../shared/icons/actions/EditIcon";
import LinkIcon from "../../../../../shared/icons/actions/LinkIcon";
import FolderIcon from "../../../../../shared/icons/FolderIcon";
import ChevronIcon from "../../../../../shared/icons/nav/ChevronIcon";
import ListIcon from "../../../../../shared/icons/nav/ListIcon";
import StarIcon from "../../../../../shared/icons/StarIcon";
import TrashIcon from "../../../../../shared/icons/actions/TrashIcon";
import Avatar from "../../../../../shared/components/Avatar/Avatar";
import Input from "../../../../../shared/components/Input/Input";
import Button from "../../../../../shared/components/Button/Button";

import { useProjectRow, type ProjectRowState } from "./useProjectRow";
import type { ProjectSummary } from "../../../../../core/interfaces/project.interface";
import { useProject } from "../../../../home/hooks/useProject";
import ShareProjectModal from "../../../../home/components/ShareProjectModal/ShareProjectModal";
import ConfirmModal from "../../../../../shared/components/ConfirmModal/ConfirmModal";

function RenameRow({
  project,
  onSave,
  onDone,
}: {
  project: ProjectSummary;
  onSave: (value: string) => void;
  onDone: () => void;
}) {
  const [name, setName] = useState(project.name);

  return (
    <div className="px-1 py-0.5">
      <Input
        value={name}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            onSave(name);
            onDone();
          }
          if (event.key === "Escape") onDone();
        }}
        autoFocus
        className="w-full"
      />
    </div>
  );
}

function ProjectShareModal({
  projectId,
  onClose,
}: {
  projectId: number;
  onClose: () => void;
}) {
  const { project, addParticipants } = useProject(projectId);

  if (!project) return null;

  return (
    <ShareProjectModal
      project={project}
      onClose={onClose}
      onAddParticipants={addParticipants}
    />
  );
}

export default function ProjectRow({
  project,
  currentPath,
  state,
}: {
  project: ProjectSummary;
  currentPath: string;
  state: ProjectRowState;
}) {
  const {
    open,
    renaming,
    active,
    path,
    triggerRef,
    menuRef,
    moveTriggerRef,
    subMenuRef,
    moveOpen,
    openMoveMenu,
    scheduleCloseMoveMenu,
    close,
    deleting,
    remove,
    requestDelete,
    saveName,
    copyLink,
    moveToArea,
    sharing,
    setSharing,
    confirmingDelete,
    setConfirmingDelete,
  } = useProjectRow(project, currentPath, state);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menu = menuRef.current;
    menu.style.left = `${Math.min(rect.right - 8, window.innerWidth - menu.offsetWidth - 8)}px`;
    menu.style.top = `${Math.max(8, Math.min(rect.top - 100, window.innerHeight - menu.offsetHeight - 8))}px`;
  }, [open, triggerRef, menuRef]);

  useLayoutEffect(() => {
    if (!moveOpen || !moveTriggerRef.current || !subMenuRef.current) return;
    const triggerRect = moveTriggerRef.current.getBoundingClientRect();
    const menuRect = menuRef.current?.getBoundingClientRect();
    const subMenu = subMenuRef.current;
    const anchorRight = menuRect?.right ?? triggerRect.right;
    const anchorLeft = menuRect?.left ?? triggerRect.left;
    const left =
      window.innerWidth - anchorRight - 8 >= subMenu.offsetWidth
        ? anchorRight + 4
        : Math.max(8, anchorLeft - subMenu.offsetWidth - 4);
    const top = Math.max(
      8,
      Math.min(
        triggerRect.top - 4,
        window.innerHeight - subMenu.offsetHeight - 8,
      ),
    );
    subMenu.style.left = `${left}px`;
    subMenu.style.top = `${top}px`;
  }, [moveOpen, moveTriggerRef, menuRef, subMenuRef]);

  return (
    <li className="min-w-0">
      {renaming ? (
        <RenameRow project={project} onSave={saveName} onDone={close} />
      ) : (
        <div
          className={`group relative badge w-full min-w-0 [&:has(.nav-action:hover)]:bg-transparent dark:[&:has(.nav-action:hover)]:bg-transparent ${
            active
              ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              : ""
          }`}
        >
          <Link to={path} className="flex min-w-0 flex-1 items-center gap-2">
            <ListIcon className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{project.name}</span>
          </Link>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => state.setMenuId(open ? null : project.id)}
            className={`nav-action shrink-0 rounded-md p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 ${
              open ? "block" : "hidden group-hover:block"
            }`}
          >
            <DotsIcon className="size-3.5 rotate-90" />
          </button>

          {open &&
            createPortal(
              <div
                ref={menuRef}
                className="shadow-main fixed flex max-h-96 flex-col gap-1 overflow-y-auto"
              >
                {state.canRename && (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      state.rename(project.id);
                    }}
                    className="badge w-full"
                  >
                    <EditIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
                    Cambiar nombre
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    close();
                    state.favorite(project);
                  }}
                  className="badge w-full"
                >
                  <StarIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  Añadir a favoritos
                </button>

                <button
                  type="button"
                  onClick={() => void copyLink()}
                  className="badge w-full"
                >
                  <LinkIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  Copiar enlace
                </button>

                <button
                  ref={moveTriggerRef}
                  type="button"
                  onMouseEnter={openMoveMenu}
                  onMouseLeave={scheduleCloseMoveMenu}
                  className="badge w-full justify-between"
                >
                  <span className="flex items-center gap-2">
                    <FolderIcon
                      fill={false}
                      className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400"
                    />
                    Mover
                  </span>
                  <ChevronIcon className="size-4 shrink-0 -rotate-90 text-neutral-400 dark:text-neutral-500" />
                </button>

                <button type="button" onClick={requestDelete} className="badge w-full">
                  <TrashIcon className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  Eliminar
                </button>

                <div className="-mx-2 border-b border-neutral-200 my-1 dark:border-neutral-800" />

                <Button
                  type="button"
                  size="base"
                  className="w-full justify-center"
                  onClick={() => {
                    close();
                    setSharing(true);
                  }}
                >
                  Uso compartido y permisos
                </Button>
              </div>,
              document.body,
            )}

          {open &&
            moveOpen &&
            createPortal(
              <div
                ref={subMenuRef}
                onMouseEnter={openMoveMenu}
                onMouseLeave={scheduleCloseMoveMenu}
                className="shadow-main fixed flex w-56 max-h-64 flex-col gap-1 overflow-y-auto"
              >
                {state.areas.length === 0 ? (
                  <span className="px-2 py-1.5 text-xs text-neutral-400 dark:text-neutral-500">
                    Sin áreas disponibles
                  </span>
                ) : (
                  state.areas.map((area) => {
                    const isCurrentArea = project.areas.some(
                      (current) => current.id === area.id,
                    );
                    return (
                      <button
                        key={area.id}
                        type="button"
                        disabled={isCurrentArea}
                        onClick={() => void moveToArea(area)}
                        className="badge w-full text-left disabled:pointer-events-none disabled:opacity-50"
                      >
                        <Avatar
                          name={area.name.trim().charAt(0)}
                          size="xs"
                          className="rounded-md lowercase"
                        />
                        <span className="min-w-0 flex-1 truncate">
                          {area.name}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>,
              document.body,
            )}
        </div>
      )}

      {sharing && (
        <ProjectShareModal
          projectId={project.id}
          onClose={() => setSharing(false)}
        />
      )}

      {confirmingDelete && (
        <ConfirmModal
          title="Eliminar proyecto"
          message={`Se eliminará "${project.name}" y todo su contenido asociado. Esta acción no se puede deshacer.`}
          confirmLabel="Eliminar"
          busy={deleting}
          onClose={() => setConfirmingDelete(false)}
          onConfirm={() => void remove()}
        />
      )}
    </li>
  );
}
