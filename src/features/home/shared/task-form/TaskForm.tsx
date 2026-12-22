import type { ReactNode } from "react";
import Form from "../../../../shared/components/Form/Form";
import Button from "../../../../shared/components/Button/Button";
import { useTaskForm, type TaskFormOperation } from "./hooks/useTaskForm";

import LabelList from "../LabelList";
import TaskStatusConfiguration from "../../components/TaskStatusConfiguration/TaskStatusConfiguration";
import TaskProperties from "./TaskProperties";
import type {
  Project,
  ProjectTaskConfiguration,
  Task,
} from "../../../../core/interfaces/task.interface";
import type { ProjectCatalogs } from "../../../../core/interfaces/project.interface";

type TaskFormProps = TaskFormOperation & {
  blocked?: boolean;
  project: Project;
  catalogs: ProjectCatalogs;
  parent?: Task;
  initialState?: string;
  onConfigured: (configuration: ProjectTaskConfiguration) => void;
  onClose: () => void;
  feedback?: ReactNode;
  onCheckCreation?: () => Promise<unknown>;
};

export default function TaskForm({
  project,
  catalogs,
  parent,
  initialState,
  blocked = false,
  onConfigured,
  onClose,
  onCheckCreation,
  feedback,
  ...operation
}: TaskFormProps) {
  const {
    name,
    setName,
    description,
    setDescription,
    stateCode,
    setStateCode,
    priority,
    setPriority,
    dueDate,
    setDueDate,
    startDate,
    responsible,
    setResponsible,
    labels,
    setLabels,
    configuring,
    setConfiguring,
    uncertainCreation,
    busy,
    canAssign,
    canConfigure,
    submit,
    handleCheckCreation,
  } = useTaskForm({
    project,
    catalogs,
    parent,
    initialState,
    ...operation,
    onConfigured,
    onCheckCreation,
  });

  return (
    <>
      <Form
        title={
          operation.task
            ? "Editar datos"
            : parent
              ? "Nueva subtarea"
              : "Nueva tarea"
        }
        submitLabel={
          operation.task ? "Guardar" : parent ? "Crear subtarea" : "Crear tarea"
        }
        size="md"
        submitting={busy}
        submitDisabled={uncertainCreation || blocked}
        onClose={onClose}
        onSubmit={submit}
      >
        <div className="col-span-2 grid min-w-0 gap-1">
          <p className="m-0 text-xs text-neutral-500 dark:text-neutral-400">
            {project.name}
            {parent && ` · Subtarea de ${parent.name}`}
          </p>
          <input
            data-initial-focus
            className="w-full rounded-md border border-neutral-200 bg-transparent px-2 py-1.5 text-lg text-neutral-700 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
            required
            maxLength={180}
            value={name}
            placeholder="Escribe el nombre de la tarea"
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="col-span-2 grid min-w-0 gap-1">
          <textarea
            readOnly={Boolean(operation.task && !project.permissions.manage)}
            rows={3}
            maxLength={10000}
            value={description}
            className="w-full resize-y rounded-md border border-neutral-200 px-2 py-2 text-xs text-neutral-700 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
            placeholder="Añade una descripción (opcional)…"
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="col-span-2">
          <TaskProperties
            task={operation.task}
            project={project}
            catalogs={catalogs}
            parent={parent}
            stateCode={stateCode}
            responsible={responsible}
            dueDate={dueDate}
            startDate={startDate}
            priority={priority}
            labels={labels}
            onConfigure={() => setConfiguring(true)}
            onState={setStateCode}
            onResponsible={setResponsible}
            onDate={setDueDate}
            onPriority={setPriority}
            onLabels={setLabels}
          />
        </div>
        {labels.length > 0 && (
          <div className="col-span-2">
            <LabelList
              labels={labels}
              onRemove={(index) =>
                setLabels((current) =>
                  current.filter((_, position) => position !== index),
                )
              }
            />
          </div>
        )}
        {!operation.task && !canAssign && (
          <p className="col-span-2 m-0 text-xs text-neutral-500">
            Se creará pendiente y asignada a ti.
          </p>
        )}
        {uncertainCreation && onCheckCreation && (
          <div className="col-span-2 flex justify-end">
            <Button
              variant="secondary"
              type="button"
              onClick={() => void handleCheckCreation()}
            >
              Consultar tareas creadas
            </Button>
          </div>
        )}
        {feedback && <div className="col-span-2">{feedback}</div>}
      </Form>
      {configuring && canConfigure && (
        <TaskStatusConfiguration
          project={project}
          onConfigured={() => {
            void onCheckCreation?.();
          }}
          onClose={() => setConfiguring(false)}
        />
      )}
    </>
  );
}
