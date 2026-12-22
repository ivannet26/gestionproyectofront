import { Link } from "react-router";
import { useDetailPanel } from "../../layout/DetailPanel/useDetailPanel";
import ProjectsIcon from "../../../shared/icons/ProjectsIcon";
import StackIcon from "../../../shared/icons/StackIcon";
import CalendarIcon from "../../../shared/icons/CalendarIcon";
import ActivityIcon from "../../../shared/icons/ActivityIcon";
import DotsIcon from "../../../shared/icons/actions/DotsIcon";
import EyeIcon from "../../../shared/icons/actions/EyeIcon";
import EditIcon from "../../../shared/icons/actions/EditIcon";
import Table, {
  type TableColumn,
} from "../../../shared/components/Table/Table";
import type { ProjectSummary } from "../../../core/interfaces/project.interface";
import { projectStateLabel } from "../../home/utils/projectState";

interface AreaProjectsTableProps {
  projects: ProjectSummary[];
  isLoading?: boolean;
}

export default function AreaProjectsTable({
  projects,
  isLoading = false,
}: AreaProjectsTableProps) {
  const { open } = useDetailPanel();

  const columns: TableColumn<ProjectSummary>[] = [
    {
      key: "name",
      header: "Proyecto",
      icon: ProjectsIcon,
      headerClassName: "w-64",
      cellClassName: "w-64",
      render: (project) => (
        <Link
          to={`/proyectos/${project.id}`}
          className="block min-w-0 truncate text-neutral-800 dark:text-neutral-100"
        >
          {project.name}
        </Link>
      ),
    },
    {
      key: "areas",
      header: "Áreas vinculadas",
      icon: StackIcon,
      headerClassName: "w-56",
      cellClassName: "w-56",
      render: (project) => (
        <div className="flex flex-wrap gap-1">
          {project.areas?.map((area) => (
            <span
              key={area.id}
              className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
            >
              {area.name}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "start_date",
      header: "Inicio",
      icon: CalendarIcon,
      headerClassName: "w-32",
      cellClassName: "w-32",
      render: (project) => project.start_date ?? "—",
    },
    {
      key: "state_code",
      header: "Estado",
      icon: ActivityIcon,
      headerClassName: "w-32",
      cellClassName: "w-32",
      render: (project) => (
        <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
          {projectStateLabel(project.state_code)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Acciones",
      icon: DotsIcon,
      headerClassName: "w-24 text-center",
      cellClassName: "w-24 text-center",
      render: (project) => (
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/proyectos/${project.id}`}
            className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            aria-label="Ver proyecto"
          >
            <EyeIcon className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => open("proyecto", project.id)}
            className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            aria-label="Editar proyecto"
          >
            <EditIcon className="size-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      data={projects}
      keyExtractor={(project) => project.id}
      isLoading={isLoading}
      skeletonRows={6}
      emptyMessage="No hay proyectos registrados en esta sección."
    />
  );
}
