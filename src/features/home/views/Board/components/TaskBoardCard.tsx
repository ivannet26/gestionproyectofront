import type { ReactNode } from "react";
import { useDraggable } from "@dnd-kit/core";
import type {
  Project,
  TaskPatchPayload,
  ProjectCatalogs,
  Task,
  TaskActionKind,
} from "../../../types";
import AssigneeSelector from "../../../shared/task-popups/AssigneePopup/AssigneeSelector";
import DatePicker from "../../../shared/DatePicker";
import PriorityPopup from "../../../shared/task-popups/PriorityPopup/PriorityPopup";
import TagPopup from "../../../shared/task-popups/TagPopup/TagPopup";
import { usePopup } from "../../../shared/task-popups/usePopup";
import PriorityBadge from "../../../../../shared/components/PriorityBadge/PriorityBadge";
import Avatar from "../../../../../shared/components/Avatar/Avatar";
import VectorIcon from "../../../../../shared/icons/VectorIcon";
import UserIcon from "../../../../../shared/icons/user/UserIcon";
import CalendarIcon from "../../../../../shared/icons/CalendarIcon";
import FlagIcon from "../../../../../shared/icons/FlagIcon";
import { tagColor } from "../../../../../utils/tagColor";
import { formatTaskDate } from "../../../utils/taskHierarchy";
import TagIcon from "../../../../../shared/icons/TagIcon";

export interface TaskCardView {
  project: Project;
  catalogs: ProjectCatalogs;
  childrenMap: Map<number, Task[]>;
  expandedParents: Set<number>;
  searching: boolean;
  onAction: (
    kind: TaskActionKind | "create",
    id: number,
    extra?: Record<string, unknown>,
  ) => void;
  onPatch: (task: Task, data: TaskPatchPayload) => Promise<void>;
  onToggleChildren: (id: number) => void;
}

interface TaskBoardCardProps {
  task: Task;
  view: TaskCardView;
  parent?: Task;
  draggable?: boolean;
  nested?: boolean;
  overlay?: boolean;
  dragPrefix?: string;
}

const stop = (e: { stopPropagation(): void }) => e.stopPropagation();
const chip =
  "inline-flex min-w-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-100 p-1 text-xs text-neutral-600 hover:bg-neutral-100 dark:border-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-900";
const icon = "size-4 shrink-0 text-neutral-400 dark:text-neutral-500";

function Chip({
  children,
  panel,
}: {
  children: ReactNode;
  panel: (close: () => void) => ReactNode;
}) {
  const { trigger, panel: panelRef, open, setOpen } = usePopup();

  return (
    <div className="min-w-0">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={chip}
      >
        {children}
      </button>
      {open && (
        <div ref={panelRef} className="fixed z-50">
          {panel(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export default function TaskBoardCard({
  task,
  view,
  parent,
  draggable = false,
  nested = false,
  overlay = false,
  dragPrefix,
}: TaskBoardCardProps) {
  const {
    project,
    catalogs,
    childrenMap,
    expandedParents,
    searching,
    onAction,
    onPatch,
    onToggleChildren,
  } = view;
  const children = overlay ? [] : (childrenMap.get(task.id) ?? []);
  const expanded = searching || expandedParents.has(task.id);
  const assignees = task.assignees ?? [];
  const dragId = dragPrefix ? `${dragPrefix}:${task.id}` : String(task.id);
  const { listeners, setNodeRef } = useDraggable({
    id: nested ? `nested-${dragId}` : overlay ? `preview-${task.id}` : dragId,
    data: { task },
    disabled: overlay || !draggable,
  });

  return (
    <>
      <div
        ref={setNodeRef}
        {...listeners}
        onClick={() => onAction("detail", task.id)}
        className={`group cursor-pointer rounded-xl border border-neutral-100 bg-white px-1.5 py-1 text-xs dark:border-neutral-900 dark:bg-neutral-950 ${
          overlay ? "w-66" : ""
        }`}
      >
        <div className="line-clamp-2 w-full px-1 py-1 text-sm font-medium text-neutral-700 dark:text-neutral-100 group-hover:text-(--accent-btn) dark:group-hover:brightness-120">
          {task.name}
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1"
          onPointerDown={stop}
          onClick={stop}
        >
          <Chip
            panel={() => (
              <AssigneeSelector
                project={project}
                value={assignees.map((item) => item.id)}
                onChange={(value) =>
                  void onPatch(task, { responsible_ids: value })
                }
              />
            )}
          >
            {assignees.length === 0 ? (
              <UserIcon className={icon} />
            ) : (
              <span className="flex items-center">
                {assignees.slice(0, 3).map((person) => (
                  <Avatar
                    key={person.id}
                    name={person.name}
                    size="xxs"
                    className="-ml-1.5 rounded-full border border-white first:ml-0 dark:border-neutral-950"
                  />
                ))}
                {assignees.length > 3 && (
                  <span className="ml-1 text-neutral-500 dark:text-neutral-400">
                    +{assignees.length - 3}
                  </span>
                )}
              </span>
            )}
          </Chip>

          <Chip
            panel={(close) => (
              <DatePicker
                value={task.due_date || ""}
                minDate={parent?.start_date ?? project.start_date ?? undefined}
                maxDate={parent?.due_date ?? project.end_date ?? undefined}
                onChange={(value) =>
                  void onPatch(task, { due_date: value || undefined })
                }
                onClose={close}
              />
            )}
          >
            <CalendarIcon className={icon} />
            {task.due_date && (
              <span className="truncate">{formatTaskDate(task.due_date)}</span>
            )}
          </Chip>

          <Chip
            panel={() => (
              <PriorityPopup
                catalogs={catalogs}
                value={task.priority}
                onChange={(value) => void onPatch(task, { priority: value })}
              />
            )}
          >
            {task.priority == null ? (
              <FlagIcon className={icon} />
            ) : (
              <span className="inline-flex px-0.5">
                <PriorityBadge
                  priority={task.priority}
                  label={
                    catalogs.priorities.find(
                      (item) => item.code === task.priority,
                    )?.name
                  }
                />
              </span>
            )}
          </Chip>

          <Chip
            panel={() => (
              <TagPopup
                labels={task.labels}
                specialties={catalogs.specialties}
                onChange={(labels) => {
                  const specialtyIds = labels.flatMap((label) =>
                    label.specialty_id == null ? [] : [label.specialty_id],
                  );
                  void onPatch(task, { specialty_ids: specialtyIds });
                }}
              />
            )}
          >
            <TagIcon className={icon} />
            {task.labels.length > 0 && (
              <span className="-my-1 flex min-w-0 items-center gap-0.5">
                {task.labels.slice(0, 2).map((label) => (
                  <span
                    key={label.id}
                    className={`max-w-20 truncate rounded-full px-2 py-0.5 text-xs lowercase ${tagColor(label.name)}`}
                  >
                    {label.name}
                  </span>
                ))}
                {task.labels.length > 2 && (
                  <span className="shrink-0 rounded-full bg-neutral-100 px-1 py-0.5 text-[10px] text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">
                    +{task.labels.length - 2}
                  </span>
                )}
              </span>
            )}
          </Chip>
        </div>

        {children.length > 0 && (
          <button
            type="button"
            className="inline-flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-1 text-sm font-medium text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900"
            onPointerDown={stop}
            onClick={(e) => {
              e.stopPropagation();
              onToggleChildren(task.id);
            }}
          >
            <VectorIcon className="size-4" />
            <span>
              {children.length}{" "}
              {children.length === 1 ? "subtarea" : "subtareas"}
            </span>
          </button>
        )}
      </div>

      {expanded && children.length > 0 && (
        <div className="space-y-2 pl-3">
          {children.map((child) => (
            <TaskBoardCard
              key={child.id}
              task={child}
              view={view}
              parent={task}
              nested
              dragPrefix={dragPrefix}
            />
          ))}
        </div>
      )}
    </>
  );
}
