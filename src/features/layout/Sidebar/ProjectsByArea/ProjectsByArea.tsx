import { useState } from "react";
import { Link } from "react-router";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import { projectPath } from "../../../../routes";
import ChevronDownIcon from "../../../../shared/icons/nav/ChevronIcon";
import ListIcon from "../../../../shared/icons/nav/ListIcon";
import ProjectsByAreaSkeleton from "./ProjectsByAreaSkeleton";
import { useProjectsByArea } from "./useProjectsByArea";
import NavEmptyState from "../../../../shared/states/NavEmptyState/NavEmptyState";
import type { ProjectSummary } from "../../../../core/interfaces/project.interface";

interface ProjectsByAreaProps {
  currentPath: string;
}

function ProjectLink({
  project,
  currentPath,
}: {
  project: ProjectSummary;
  currentPath: string;
}) {
  const path = projectPath(project.id);
  const active = currentPath === path || currentPath.startsWith(`${path}/`);

  return (
    <Link
      to={path}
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
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});

  if (isLoading) return <ProjectsByAreaSkeleton />;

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
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {projects.map((project) => (
          <li key={project.id} className="min-w-0">
            <ProjectLink project={project} currentPath={currentPath} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {groups.map((area) => {
        const expanded = !collapsed[area.id];

        return (
          <li key={area.id} className="min-w-0">
            <button
              type="button"
              onClick={() =>
                setCollapsed((current) => ({
                  ...current,
                  [area.id]: expanded,
                }))
              }
              className="badge w-full min-w-0 text-left flex items-center gap-2"
            >
              <div className="group/avatar relative flex size-5 shrink-0 items-center justify-center">
                <Avatar
                  name={area.name.trim().charAt(0)}
                  size="xs"
                  className="rounded-md lowercase"
                />
                <div className="absolute inset-0 hidden items-center justify-center rounded-md bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 group-hover/avatar:flex">
                  <ChevronDownIcon
                    className={`size-3.5 shrink-0 ${expanded ? "" : "-rotate-90"}`}
                    fill={true}
                  />
                </div>
              </div>
              <span className="min-w-0 flex-1 truncate">{area.name}</span>
            </button>

            {expanded && (
              <ul className="m-0 ml-4 mt-1 flex list-none flex-col gap-1 p-0">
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
