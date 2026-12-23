import { useState } from "react";
import type { EditTaskPayload, Project, Task } from "../../types";
import { taskAssignees } from "../../utils/taskAssignees";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import { usePopup } from "./usePopup";
import AssigneeSelector from "../ResponsiblePicker/AssigneeSelector";

export default function AssigneePopup({
  project,
  task,
  onPatch,
  showName = false,
}: {
  project: Project;
  task: Task;
  onPatch: (task: Task, data: Partial<EditTaskPayload>) => Promise<void>;
  showName?: boolean;
}) {
  const { panel, trigger, open, setOpen } = usePopup();
  const people = taskAssignees(task);
  const hasAssignees = people.length > 0;
  const [value, setValue] = useState<number[]>(() => people.map((p) => p.id));
  const disabled = !(project.permissions.manage && task.permissions.assign);

  const title = hasAssignees
    ? `Responsable: ${people.map((p) => p.name).join(", ")}`
    : "Asignar responsable";

  function handleChange(next: number[]) {
    const prev = value;
    setValue(next);
    void onPatch(task, { responsible_ids: next }).catch(() => setValue(prev));
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        title={title}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-2 py-1 text-xs hover:bg-neutral-100 disabled:cursor-default disabled:opacity-50 dark:border-neutral-800 dark:hover:bg-neutral-800"
      >
        {hasAssignees ? (
          <>
            <Avatar name={people[0].name} size="xxs" className="rounded-full" />
            {showName ? (
              <span className="truncate max-w-40 text-neutral-700 dark:text-neutral-200">
                {people.map((p) => p.name).join(", ")}
              </span>
            ) : (
              people.length > 1 && <span>+{people.length - 1}</span>
            )}
          </>
        ) : (
          <>
            <UserIcon className="size-4 text-neutral-400" />
            {showName && (
              <span className="text-neutral-500 dark:text-neutral-400">
                Sin asignar
              </span>
            )}
          </>
        )}
      </button>

      {open && (
        <div
          ref={panel}
          className="popup fixed w-72 max-w-full overflow-y-auto"
        >
          <AssigneeSelector
            project={project}
            value={value}
            onChange={handleChange}
          />
        </div>
      )}
    </>
  );
}
