import { useState } from "react";
import Panel from "../../../shared/components/Panel/Panel";
import Button from "../../../shared/components/Button/Button";
import Input from "../../../shared/components/Input/Input";
import Select from "../../../shared/components/Select/Select";
import Textarea from "../../../shared/components/Textarea/Textarea";
import Avatar from "../../../shared/components/Avatar/Avatar";
import BuildingIcon from "../../../shared/icons/BuildingIcon";
import CalendarIcon from "../../../shared/icons/CalendarIcon";
import HourglassIcon from "../../../shared/icons/HourglassIcon";
import StatusIcon from "../../../shared/icons/StatusIcon";
import TeamsIcon from "../../../shared/icons/user/TeamsIcon";
import { stateNames } from "../views/Dashboard/utils/format";
import { formatTaskDate } from "../utils/taskHierarchy";
import { useProject } from "../hooks/useProject";
import { usePanel } from "../hooks/usePanel";
import ShareProjectModal from "./ShareProjectModal/ShareProjectModal";

const ROW = "flex items-center gap-3";
const LABEL =
  "flex w-28 shrink-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400";

export default function ProjectPanel({
  projectId,
  onClose,
}: {
  projectId: number;
  onClose: () => void;
}) {
  const { project, addParticipants } = useProject(projectId);
  const panel = usePanel(projectId);
  const [sharing, setSharing] = useState(false);

  if (!project) return null;

  const participants = project.participants ?? [];
  const currentArea = project.areas?.[0];

  return (
    <>
      <Panel onClose={onClose}>
        <div key={project.id} className="flex flex-col gap-6 p-6">
          <div className="flex flex-col gap-1">
            <input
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
                {stateNames[project.state_code] ?? project.state_code}
              </span>
              <Button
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
              <label className={LABEL} htmlFor="panel-end-date">
                <CalendarIcon className="size-4 shrink-0" />
                Fecha límite
              </label>
              <Input
                id="panel-end-date"
                type="date"
                defaultValue={project.end_date?.slice(0, 10) ?? ""}
                className="appearance-none"
                onClick={(e) => {
                  try {
                    e.currentTarget.showPicker();
                  } catch {
                    return;
                  }
                }}
                onChange={(e) => panel.updateEndDate(e.target.value)}
              />
            </div>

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
