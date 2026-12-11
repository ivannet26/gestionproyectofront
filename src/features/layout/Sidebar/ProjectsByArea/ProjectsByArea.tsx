import { useState } from "react";
import { Link } from "react-router";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import { projectPath } from "../../../../routes";
import ChevronDownIcon from "../../../../shared/icons/nav/ChevronIcon";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import { useProjectsByArea } from "./useProjectsByArea";
import NavEmptyState from "../../../../shared/states/NavEmptyState/NavEmptyState";
import type { ProjectSummary } from "../../../../core/interfaces/project.interface";

interface ProjectsByAreaProps {
  currentPath: string;
}

function isProjectActive(projectId: number, currentPath: string) {
  const path = projectPath(projectId);
  return currentPath === path || currentPath.startsWith(`${path}/`);
}

function ProjectLink({
  project,
  currentPath,
}: {
  project: ProjectSummary;
  currentPath: string;
}) {
  const active = isProjectActive(project.id, currentPath);

  return (
    <Link
      to={projectPath(project.id)}
      className={`badge min-w-0 ${
        active
          ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          : ""
      }`}
    >
      <ListIcon className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{project.name}</span>
    </Link>
  );
}

export default function ProjectsByArea({ currentPath }: ProjectsByAreaProps) {
  const { groups, projects, grouped, isLoading } = useProjectsByArea();
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  if (isLoading) return null;

  if (projects.length === 0) {
    return (
      <NavEmptyState
        iconName="projects"
        title="Cuando te asignen a un proyecto, lo verás aquí."
        color="#8b5cf6"
      />
    );
  }

  if (!grouped) {
    return (
      <ul className="flex flex-col gap-0.5">
        {projects.map((project) => (
          <li key={project.id} className="min-w-0">
            <ProjectLink project={project} currentPath={currentPath} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex flex-col gap-0.5">
      {groups.map((area) => {
        const hasActive = area.projects.some((project) =>
          isProjectActive(project.id, currentPath),
        );
        const isOpen = expanded[area.id] ?? hasActive;

        return (
          <li key={area.id} className="min-w-0">
            <button
              type="button"
              onClick={() =>
                setExpanded((current) => ({
                  ...current,
                  [area.id]: !isOpen,
                }))
              }
              className="group badge w-full min-w-0 text-left"
            >
              <div className="relative flex size-5 shrink-0 items-center justify-center">
                <Avatar
                  name={area.name.trim().charAt(0)}
                  size="xs"
                  className="rounded-md lowercase"
                />
                <div className="absolute inset-0 hidden items-center justify-center bg-neutral-200 text-neutral-700 group-hover:flex dark:bg-neutral-800 dark:text-neutral-200">
                  <ChevronDownIcon
                    className={`size-3.5 shrink-0 ${isOpen ? "" : "-rotate-90"}`}
                    fill
                  />
                </div>
              </div>
              <span className="min-w-0 flex-1 truncate">{area.name}</span>
            </button>

            {isOpen && (
              <ul className="ml-4 mt-1 flex flex-col gap-0.5 border-l border-neutral-200 pl-2 dark:border-neutral-800">
                {area.projects.map((project) => (
                  <li key={project.id} className="min-w-0">
                    <ProjectLink project={project} currentPath={currentPath} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
