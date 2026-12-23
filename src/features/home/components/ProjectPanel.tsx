import { useState, type ComponentType } from "react";
import Panel from "../../../shared/components/Panel/Panel";
import Button from "../../../shared/components/Button/Button";
import Select from "../../../shared/components/Select/Select";
import Textarea from "../../../shared/components/Textarea/Textarea";
import Avatar from "../../../shared/components/Avatar/Avatar";
import BuildingIcon from "../../../shared/icons/BuildingIcon";
import CalendarIcon from "../../../shared/icons/CalendarIcon";
import HourglassIcon from "../../../shared/icons/HourglassIcon";
import StatusIcon from "../../../shared/icons/StatusIcon";
import TeamsIcon from "../../../shared/icons/user/TeamsIcon";
import ConfirmModal from "../../../shared/components/ConfirmModal/ConfirmModal";
import { projectStateLabel, projectStates } from "../utils/projectState";
import { formatTaskDate } from "../utils/taskHierarchy";
import { useProjectPanel } from "../hooks/useProjectPanel";
import DatePicker from "../shared/DatePicker";
import { usePopup } from "../shared/task-popups/usePopup";
import ShareProjectModal from "./ShareProjectModal/ShareProjectModal";

const ROW = "flex items-center gap-3";
const LABEL =
  "flex w-28 shrink-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400";

function ProjectDateField({
  label,
  icon: Icon,
  value,
  minDate,
  maxDate,
  onChange,
}: {
  label: string;
  icon: ComponentType<{ className?: string }>;
  value: string;
  minDate?: string;
  maxDate?: string;
  onChange: (value: string) => void;
}) {
  const { panel, trigger, open, setOpen } = usePopup();

  return (
    <div className={ROW}>
      <span className={LABEL}>
        <Icon className="size-4 shrink-0" />
        {label}
      </span>
      <button
        ref={trigger}
        type="button"
        title={label}
        onClick={() => setOpen(!open)}
        className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-neutral-200 px-2 py-1 text-xs text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-800"
      >
        <CalendarIcon className="size-4 shrink-0 text-neutral-400" />
        <span className="truncate">
          {value ? formatTaskDate(value) : "Sin fecha"}
        </span>
      </button>
      {open && (
        <div
          ref={panel}
          className="fixed z-50 w-max max-w-full overflow-y-auto"
        >
          <DatePicker
            title={label}
            value={value}
            minDate={minDate}
            maxDate={maxDate}
            onChange={onChange}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
export default function ProjectPanel({
  projectId,
  onClose,
}: {
  projectId: number;
  onClose: () => void;
}) {
  const { project, addParticipants, ...panel } = useProjectPanel(projectId);
  const [sharing, setSharing] = useState(false);

  if (!project) return null;

  const participants = project.participants ?? [];
  const currentArea = project.areas?.[0];
  const readOnly = !project.permissions.manage;
  const reopening = panel.confirming === "reopen";

  return (
    <>
      <Panel onClose={onClose}>
        <div key={project.id} className="flex min-w-0 flex-col gap-6 p-6">
          <div className="flex flex-col gap-1">
            <input
              disabled={readOnly}
              defaultValue={project.name}
              onBlur={(e) => panel.saveName(e.target.value, project.name)}
              placeholder="Nombre del proyecto"
              className="w-full bg-transparent mt-2 mb-4 text-xl font-medium text-neutral-800 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500"
            />
            <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="flex items-center gap-1.5">
                <HourglassIcon className="size-4 shrink-0" />
                {formatTaskDate(project.start_date)}
              </span>
              <span className="flex items-center gap-1.5">
                <StatusIcon className="size-4 shrink-0" />
                {projectStateLabel(project.state_code)}
              </span>
              <Button
                disabled={readOnly}
                type="button"
                variant="secondary"
                size="sm"
                className="ml-auto"
                onClick={() => setSharing(true)}
              >
                <TeamsIcon className="size-4" />
                Uso compartido y permisos
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className={ROW}>
              <label className={LABEL} htmlFor="panel-area">
                <BuildingIcon className="size-4 shrink-0" fill={false} />
                Área
              </label>
              <div className="min-w-0 flex-1">
                <Select
                  id="panel-area"
                  disabled={readOnly}
                  defaultValue={project.areas?.[0]?.id ?? ""}
                  onChange={(e) =>
                    panel.updateArea(
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                >
                  <option value="">Selecciona un área</option>
                  {currentArea &&
                    !panel.areas.some((area) => area.id === currentArea.id) && (
                      <option value={currentArea.id}>{currentArea.name}</option>
                    )}
                  {panel.areas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className={ROW}>
              <label className={LABEL} htmlFor="panel-state">
                <StatusIcon className="size-4 shrink-0" />
                Estado
              </label>
              <div className="min-w-0 flex-1">
                <Select
                  id="panel-state"
                  value={
                    project.state_code === "PUBLICADO"
                      ? "PENDIENTE"
                      : project.state_code
                  }
                  disabled={panel.saving || (readOnly && !panel.canReopen)}
                  onChange={(e) => panel.updateState(e.target.value)}
                >
                  {projectStates.map(({ code, label }) => (
                    <option
                      key={code}
                      value={code}
                      disabled={readOnly && code === "PENDIENTE"}
                    >
                      {code === "PENDIENTE" &&
                      project.state_code !== "PENDIENTE"
                        ? projectStateLabel("PUBLICADO")
                        : label}
                    </option>
                  ))}
                  {project.state_code !== "PUBLICADO" &&
                    !projectStates.some(
                      ({ code }) => code === project.state_code,
                    ) && (
                      <option disabled value={project.state_code}>
                        {projectStateLabel(project.state_code)}
                      </option>
                    )}
                </Select>
              </div>
            </div>

            <ProjectDateField
              label="Fecha de inicio"
              icon={HourglassIcon}
              value={project.start_date?.slice(0, 10) ?? ""}
              maxDate={project.end_date?.slice(0, 10) ?? undefined}
              onChange={(value) =>
                panel.updateStartDate(value, project.end_date)
              }
            />

            <ProjectDateField
              label="Fecha límite"
              icon={CalendarIcon}
              value={project.end_date?.slice(0, 10) ?? ""}
              minDate={project.start_date?.slice(0, 10) ?? undefined}
              onChange={(value) =>
                panel.updateEndDate(value, project.start_date)
              }
            />

            <div className={ROW}>
              <span className={LABEL}>
                <TeamsIcon className="size-4 shrink-0" />
                Integrantes
              </span>
              <div className="flex -space-x-1.5">
                {participants.map((member) => (
                  <Avatar
                    key={member.id}
                    name={member.name}
                    size="sm"
                    className="rounded-full ring-2 ring-white dark:ring-neutral-900"
                  />
                ))}
              </div>
            </div>
          </div>

          <Textarea
            disabled={readOnly}
            rows={4}
            defaultValue={project.description ?? ""}
            className="p-3! text-sm!"
            onBlur={(e) =>
              panel.saveDescription(e.target.value, project.description ?? "")
            }
            placeholder="Añade una descripción..."
          />

          {project.requirements?.length > 0 && (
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
          )}
        </div>
      </Panel>

      {panel.confirming && (
        <ConfirmModal
          title={reopening ? "Reabrir proyecto" : "Concluir proyecto"}
          message={
            reopening
              ? "El proyecto volverá a En curso y aparecerá en Inicio. Las tareas conservarán sus estados."
              : "Todas las tareas y subtareas deben estar en Cerrado. El proyecto dejará de aparecer en Inicio y solo podrá reabrirse desde Organización."
          }
          confirmLabel={reopening ? "Reabrir" : "Concluir"}
          onConfirm={panel.confirmTransition}
          onClose={panel.cancelTransition}
        />
      )}

      {sharing && (
        <ShareProjectModal
          project={project}
          onClose={() => setSharing(false)}
          onAddParticipants={addParticipants}
        />
      )}
    </>
  );
}
