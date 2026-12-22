import { useEffect, useRef, useState } from "react";
import Avatar from "../../../../../../../shared/components/Avatar/Avatar";
import { taskAssignees } from "../../../../../utils/taskAssignees";
import type { TaskFieldView } from "../types";
import UserPlusIcon from "../../../../../../../shared/icons/user/UserPlusIcon";
import AssigneeSelector from "../../../../../shared/ResponsiblePicker/AssigneeSelector";

export default function TaskAssigneeCell({ view }: { view: TaskFieldView }) {
  const { task, project, onPatch } = view;
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const people = taskAssignees(task);
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    people.map((p: { id: number }) => p.id),
  );

  useEffect(() => {
    if (!open) return;
    function handle(event: MouseEvent) {
      if (!container.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const handleChange = (next: number[]) => {
    setSelectedIds(next);
    void onPatch(task, { responsible_ids: next });
  };

  return (
    <td className="h-9">
      <div ref={container} className="relative h-full w-full">
        <button
          type="button"
          onClick={() => {
            setSelectedIds(people.map((person) => person.id));
            setOpen((previous) => !previous);
          }}
          className="flex h-full w-full items-center gap-1.5 rounded-md border border-transparent px-2 text-xs text-neutral-700 hover:border-neutral-300 dark:text-neutral-300 dark:hover:border-neutral-700"
        >
          {people.length > 0 ? (
            <span className="flex items-center gap-1">
              {people
                .slice(0, 3)
                .map((person: { id: number; name: string }) => (
                  <Avatar
                    key={person.id}
                    name={person.name}
                    size="xs"
                    className="rounded-full"
                  />
                ))}
              {people.length > 3 && (
                <span className="text-xs text-neutral-500">
                  +{people.length - 3}
                </span>
              )}
            </span>
          ) : (
            <UserPlusIcon
              className="size-4 shrink-0 text-neutral-400"
              fill={false}
            />
          )}
        </button>
        {open && (
          <div className="popup absolute left-0 top-full mt-1 w-72">
            <AssigneeSelector
              project={project}
              value={selectedIds}
              onChange={handleChange}
            />
          </div>
        )}
      </div>
    </td>
  );
}
