import { useState } from "react";
import type {
  Label,
  Project,
  Task,
} from "../../../../core/interfaces/task.interface";
import type { ProjectCatalogs } from "../../../../core/interfaces/project.interface";
import TaskOptionalProperties from "./TaskOptionalProperties";
import TaskProperty from "../task-fields/TaskProperty";
import CheckIcon from "../../../../shared/icons/states/CheckIcon";
import StatusIcon from "../../../../shared/icons/StatusIcon";
import { getIcon } from "../../../../shared/icons/icon-catalog";

interface TaskPropertiesProps {
  project: Project;
  catalogs: ProjectCatalogs;
  task?: Task;
  parent?: Task;
  stateCode: string;
  responsible: number[];
  dueDate: string;
  startDate: string;
  priority: number | null;
  labels: Label[];
  onState: (value: string) => void;
  onResponsible: (value: number[]) => void;
  onDate: (value: string) => void;
  onPriority: (value: number | null) => void;
  onLabels: (value: Label[]) => void;
  onConfigure: () => void;
}

export default function TaskProperties({
  task,
  project,
  catalogs,
  parent,
  stateCode,
  responsible,
  dueDate,
  priority,
  labels,
  onState,
  onResponsible,
  onDate,
  onPriority,
  onLabels,
  startDate,
}: TaskPropertiesProps) {
  const [stateSearch, setStateSearch] = useState("");
  const canAssign =
    project.permissions.assign_tasks && (!task || task.permissions.assign);
  const states = [...(project.estados ?? [])].sort(
    (a, b) => a.orden - b.orden || a.id - b.id,
  );
  const filtered = states.filter((state) =>
    state.nombre
      .toLocaleLowerCase("es")
      .includes(stateSearch.trim().toLocaleLowerCase("es")),
  );
  const current = states.find(
    (state) => String(state.id) === stateCode || state.nombre === stateCode,
  );
  const stateName = current?.nombre ?? "Estado";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!task && (
        <TaskProperty
          id="task-initial-state"
          label="Estado inicial"
          value={stateName}
          icon={StatusIcon}
        >
          {(close) => (
            <>
              <input
                id="task-state-search"
                type="search"
                placeholder="Buscar estado"
                value={stateSearch}
                onChange={(event) => setStateSearch(event.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-700 placeholder:text-neutral-500 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              />
              <div className="mt-2 max-h-60 overflow-y-auto rounded-lg border border-neutral-200 dark:border-neutral-800">
                {filtered.map((state) => {
                  const Icon = getIcon(state.icono);
                  return (
                    <button
                      key={state.id}
                      type="button"
                      className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                      onClick={() => {
                        onState(String(state.id));
                        close();
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-flex shrink-0"
                          style={{ color: state.color }}
                        >
                          <Icon className="size-4" />
                        </span>
                        <span>{state.nombre}</span>
                      </div>
                      {String(state.id) === stateCode && (
                        <CheckIcon className="size-4" />
                      )}
                    </button>
                  );
                })}
                {filtered.length === 0 && (
                  <p className="p-3 text-xs text-neutral-500 dark:text-neutral-400">
                    No hay estados.
                  </p>
                )}
              </div>
            </>
          )}
        </TaskProperty>
      )}
      <TaskOptionalProperties
        project={project}
        catalogs={catalogs}
        responsible={responsible}
        dueDate={dueDate}
        priority={priority}
        labels={labels}
        canAssign={canAssign}
        min={startDate || parent?.start_date || project.start_date || undefined}
        max={parent?.due_date ?? project.end_date ?? undefined}
        onResponsible={onResponsible}
        onDate={onDate}
        onPriority={onPriority}
        onLabels={onLabels}
      />
    </div>
  );
}
