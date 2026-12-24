import { Link } from "react-router";
import Button from "../../../shared/components/Button/Button";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import CalendarIcon from "../../../shared/icons/CalendarIcon";
import FileIcon from "../../../shared/icons/FileIcon";
import FolderIcon from "../../../shared/icons/FolderIcon";
import SettingsIcon from "../../../shared/icons/SettingsIcon";
import StackIcon from "../../../shared/icons/StackIcon";
import StarIcon from "../../../shared/icons/StarIcon";
import TeamsIcon from "../../../shared/icons/user/TeamsIcon";
import TablerIcon from "../../../shared/icons/TablerIcon";
import { projectPath } from "../../../routes";
import type { Project } from "../../../core/interfaces/task.interface";
import type { ProjectSummary } from "../../../core/interfaces/project.interface";
import Avatar from "../../../shared/components/Avatar/Avatar";
import SlashIcon from "../../../shared/icons/nav/SlashIcon";

const VIEWS = [
  { id: "lista", label: "Lista", Icon: FileIcon, color: "bg-sky-500" },
  { id: "tablero", label: "Tablero", Icon: StackIcon, color: "bg-emerald-500" },
  {
    id: "overview",
    label: "Overview",
    Icon: TablerIcon,
    color: "bg-indigo-500",
  },
  { id: "gantt", label: "Gantt", Icon: CalendarIcon, color: "bg-yellow-500" },
] as const;

interface ProjectHeaderProps {
  project: Project | (ProjectSummary & { is_favorite?: boolean });
  viewKey: string;
  onToggleFavorite: () => void;
  onShare?: () => void;
  onOpenPanel?: () => void;
  pending?: boolean;
}

export default function ProjectHeader({
  project,
  viewKey,
  onToggleFavorite,
  onShare,
  onOpenPanel,
  pending = false,
}: ProjectHeaderProps) {
  const areaName = project.areas?.[0]?.name ?? "Área no disponible";
  const activeView = VIEWS.find((v) => v.id === viewKey) ?? VIEWS[0];
  const ActiveViewIcon = activeView.Icon;

  return (
    <SectionHeader
      title={
        <nav className="min-w-0 text-sm">
          <ol className="flex min-w-0 items-center gap-1">
            <li className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
              <Avatar
                name={areaName.slice(0, 1)}
                size="xxs"
                className="rounded-sm"
              />
              <span className="truncate font-normal">{areaName}</span>
            </li>
            <li className="flex min-w-0 items-center gap-1 text-neutral-600 dark:text-neutral-400">
              <SlashIcon className="size-4 shrink-0 text-neutral-400" />
              <FolderIcon className="size-4 shrink-0" fill={false} />
              <Link
                to={projectPath(project.id)}
                className="truncate font-normal"
              >
                {project.name}
              </Link>
            </li>
            <li className="flex shrink-0 items-center gap-1 text-neutral-700 dark:text-neutral-200">
              <SlashIcon className="size-4 shrink-0 text-neutral-400" />
              <ActiveViewIcon className="size-4 shrink-0" />
              <span>{activeView.label}</span>
            </li>
            <li className="shrink-0">
              <button
                type="button"
                disabled={pending || project.is_favorite === undefined}
                aria-label={
                  project.is_favorite
                    ? "Quitar proyecto de favoritos"
                    : "Marcar proyecto como favorito"
                }
                aria-pressed={project.is_favorite}
                onClick={onToggleFavorite}
                className={`rounded-lg p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 ${
                  project.is_favorite ? "text-yellow-400" : "text-neutral-400"
                }`}
              >
                <StarIcon
                  className="size-4"
                  fill={Boolean(project.is_favorite)}
                />
              </button>
            </li>
          </ol>
        </nav>
      }
      action={
        <div className="flex items-center gap-2">
          {onShare && (
            <Button type="button" onClick={onShare} variant="secondary">
              <TeamsIcon className="size-4" />
              <span>Compartir</span>
            </Button>
          )}
          {project.permissions.manage && (
            <Button
              type="button"
              onClick={onOpenPanel}
              variant="secondary"
              disabled={!onOpenPanel}
            >
              <SettingsIcon className="size-4" />
              <span>Gestionar</span>
            </Button>
          )}
        </div>
      }
    >
      <nav className="flex flex-wrap gap-2 text-xs">
        {VIEWS.map(({ id, label, Icon, color }) => (
          <Link
            key={id}
            to={`?vista=${id}`}
            className={`flex items-center gap-1.5 border-b-2 pb-2 font-medium ${
              viewKey === id
                ? "border-neutral-800 text-neutral-700 dark:border-neutral-100 dark:text-neutral-100"
                : "border-transparent text-neutral-600 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
          >
            <span className={`rounded p-0.5 text-neutral-100 ${color}`}>
              <Icon className="size-3" fill />
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </SectionHeader>
  );
}
