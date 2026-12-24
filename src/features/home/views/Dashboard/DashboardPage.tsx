import SectionHeader from "../../../layout/SectionHeader/SectionHeader";
import Button from "../../../../shared/components/Button/Button";
import { useDashboard } from "./hooks/useDashboard";
import DashboardFilters from "./components/DashboardFilters";
import DashboardKpis from "./components/DashboardKpis";
import DashboardSkeleton from "./components/DashboardSkeleton";
import Timeline from "./components/Timeline";
import StateDistribution from "./components/StateDistribution";
import Portfolio from "./components/Portfolio";
import Workload from "./components/Workload";
import Attention from "./components/Attention";

const timestamp = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Lima",
});

export default function DashboardPage() {
  const model = useDashboard();
  const { data, isPending, isError, refetch } = model.query;
  return (
    <div className="@container flex h-full min-w-0 flex-col overflow-hidden">
      <SectionHeader
        title={
          <h1 className="text-lg font-semibold tracking-tight dark:text-neutral-100">Dashboard general</h1>
        }
        action={
          data && (
            <span className="text-right text-xs text-neutral-600 dark:text-neutral-400">
              Al {timestamp.format(new Date(data.as_of))} · Lima
            </span>
          )
        }
      />
      <div className="grid min-h-0 min-w-0 flex-1 content-start gap-4 overflow-y-auto p-3">
        <DashboardFilters model={model} />
        {isPending ? (
          <DashboardSkeleton />
        ) : isError && !data ? (
          <div className="flex flex-wrap items-center gap-3 py-4 text-sm">
            Estadísticas no disponibles.
            <Button variant="secondary" onClick={() => void refetch()}>
              Reintentar
            </Button>
          </div>
        ) : (
          data && (
            <>
              <DashboardKpis kpis={data.kpis} />
              <div className="grid min-w-0 items-start gap-3 @3xl:grid-cols-12 @3xl:gap-4">
                <Timeline timeline={data.timeline} deadlines={data.deadlines} />
                <StateDistribution states={data.states} />
                <Portfolio projects={data.projects} />
                <Workload workload={data.workload} />
                <Attention attention={data.attention} />
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}
