import OverviewSkeleton from "./components/OverviewSkeleton";
import ProjectChartsSection from "./components/ProjectChartsSection";
import ProjectKpis from "./components/ProjectKpis";
import ProjectTeamTable from "./components/ProjectTeamTable";
import { useProjectCharts } from "./hooks/useOverview";
import type { Project } from "../../../../core/interfaces/task.interface";

interface Props {
  project: Project;
}

export default function OverviewView({ project }: Props) {
  const { data, isLoading, statusColors } = useProjectCharts(project.id);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto py-1 scrollbar-none" aria-busy={isLoading || undefined}>
      {isLoading ? (
        <OverviewSkeleton />
      ) : data ? (
        <div className="flex flex-col gap-4">
          <ProjectKpis summary={data.summary} />
          <ProjectChartsSection
            charts={data.charts}
            totalTasks={data.summary.total_tasks || 1}
            statusColors={statusColors}
          />
          <ProjectTeamTable people={data.tables?.people} />
        </div>
      ) : null}
    </div>
  );
}
