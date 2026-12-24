import { useMemo } from "react";
import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";
import type { ChartData } from "../../../../../core/interfaces/projectOverview.interface";
import InfoIcon from "../../../../../shared/icons/feedback/InfoIcon";
import {
  buildLineOptions,
  buildPieOptions,
  buildStatusPieData,
  buildTimelineData,
  useChartTheme,
} from "../utils/chartConfig";

ChartJS.register(
  ArcElement,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
);

interface Props {
  charts: {
    timeline: ChartData;
    status_distribution: ChartData;
  };
  totalTasks: number;
  statusColors: Record<string, string>;
}

export default function ProjectChartsSection({
  charts,
  totalTasks,
  statusColors,
}: Props) {
  const theme = useChartTheme();
  const timelineData = useMemo(
    () => buildTimelineData(charts.timeline, theme),
    [charts.timeline, theme],
  );
  const statusPieData = useMemo(
    () => buildStatusPieData(charts.status_distribution, statusColors),
    [charts.status_distribution, statusColors],
  );
  const lineOptions = useMemo(
    () => buildLineOptions(theme.isDark),
    [theme.isDark],
  );
  const pieOptions = useMemo(
    () => buildPieOptions(theme.isDark),
    [theme.isDark],
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900 lg:col-span-8">
        <div className="mb-3 flex items-center gap-1.5">
          <h2 className="text-sm font-medium text-neutral-800 dark:text-neutral-100">
            Velocidad de entrega
          </h2>
          <span
            title="Evolución acumulada de tareas creadas y completadas en el tiempo"
            className="inline-flex text-neutral-400 dark:text-neutral-500"
          >
            <InfoIcon className="size-4" />
          </span>
        </div>
        <div className="h-64 w-full">
          {timelineData && <Line data={timelineData} options={lineOptions} />}
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900 lg:col-span-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-medium text-neutral-800 dark:text-neutral-100">
              Distribución de estados
            </h2>
            <span
              title="Proporción actual de tareas según su estado"
              className="inline-flex text-neutral-400 dark:text-neutral-500"
            >
              <InfoIcon className="size-4" />
            </span>
          </div>
          <span className="text-xs  text-neutral-500 dark:text-neutral-400">
            {totalTasks}
          </span>
        </div>
        <div className="mx-auto flex h-64 w-full max-w-100 items-center justify-center">
          {statusPieData && <Pie data={statusPieData} options={pieOptions} />}
        </div>
      </div>
    </div>
  );
}
