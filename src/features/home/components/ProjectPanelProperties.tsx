import type { ChangeEvent } from "react";
import Skeleton from "../../../shared/components/Skeleton/Skeleton";
import Avatar from "../../../shared/components/Avatar/Avatar";
import Input from "../../../shared/components/Input/Input";
import Select from "../../../shared/components/Select/Select";
import BuildingIcon from "../../../shared/icons/BuildingIcon";
import CalendarIcon from "../../../shared/icons/CalendarIcon";
import TeamsIcon from "../../../shared/icons/user/TeamsIcon";
import type { Area } from "../../../core/interfaces/organization.interface";
import type { Project } from "../../../core/interfaces/task.interface";

interface ProjectPanelPropertiesProps {
  project: Project;
  areaId: number | null;
  onAreaChange: (value: number | null) => void;
  endDate: string;
  onEndDateChange: (value: string) => void;
  areas: Area[];
  areasLoading: boolean;
}

function formatDate(value: string | null): string {
  if (!value) return "Sin fecha";
  return value.slice(0, 10);
}

export default function ProjectPanelProperties({
  project,
  areaId,
  onAreaChange,
  endDate,
  onEndDateChange,
  areas,
  areasLoading,
}: ProjectPanelPropertiesProps) {
  const participants = project.participants ?? [];

  return (
    <div
      aria-busy={areasLoading || undefined}
      className="divide-y divide-neutral-100 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800"
    >
      <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
        <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <BuildingIcon className="size-4 shrink-0" fill={false} />
          Área
        </span>
        {areasLoading ? (
          <Skeleton className="h-7 w-full rounded-md" />
        ) : (
          <Select
            value={areaId ?? ""}
            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
              onAreaChange(e.target.value ? Number(e.target.value) : null)
            }
            className="border-transparent bg-transparent hover:bg-neutral-100 focus:border-neutral-300 focus:bg-white dark:hover:bg-neutral-800/60 dark:focus:border-neutral-700 dark:focus:bg-neutral-900"
          >
            <option value="">Selecciona un área</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </Select>
        )}
      </div>

      <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
        <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <CalendarIcon className="size-4 shrink-0" />
          Fecha límite
        </span>
        <Input
          type="date"
          value={endDate}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            onEndDateChange(e.target.value)
          }
          className="border-transparent bg-transparent hover:bg-neutral-100 focus:border-neutral-300 focus:bg-white dark:hover:bg-neutral-800/60 dark:focus:border-neutral-700 dark:focus:bg-neutral-900"
        />
      </div>

      {project.start_date && (
        <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
          <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            <CalendarIcon className="size-4 shrink-0" />
            Inicio
          </span>
          <span className="px-2 text-xs tabular-nums text-neutral-600 dark:text-neutral-300">
            {formatDate(project.start_date)}
          </span>
        </div>
      )}

      {participants.length > 0 && (
        <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5">
          <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            <TeamsIcon className="size-4 shrink-0" />
            Equipo
          </span>
          <div className="flex items-center gap-2 px-2">
            <div className="flex -space-x-1.5">
              {participants.slice(0, 4).map((member) => (
                <Avatar
                  key={member.id}
                  name={member.name}
                  title={member.name}
                  size="xs"
                  className="rounded-full ring-2 ring-white dark:ring-neutral-900"
                />
              ))}
            </div>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              {participants.length}{" "}
              {participants.length === 1 ? "integrante" : "integrantes"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
