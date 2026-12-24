import { useState } from "react";
import {
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { DashboardStatistics } from "../../../../../core/interfaces/dashboard.interface";
import {
  buildLineOptions,
  useChartTheme,
} from "../../Overview/utils/chartConfig";
import { count, dateLabel, percent } from "../utils/format";
import Panel from "./Panel";

Chart.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Filler,
  Tooltip,
);

function DailyFigures({ timeline }: Pick<DashboardStatistics, "timeline">) {
  const [open, setOpen] = useState(false);
  return (
    <details
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="mt-1 text-xs text-neutral-600 dark:text-neutral-400"
    >
      <summary className="w-fit cursor-pointer hover:underline">
        Ver cifras por día
      </summary>
      {open && (
        <div className="mt-2 max-h-48 overflow-auto">
          <table className="w-full text-right ">
            <thead>
              <tr>
                <th className="text-left">Fecha</th>
                <th>Creadas</th>
                <th>Completadas</th>
              </tr>
            </thead>
            <tbody>
              {timeline.map((d) => (
                <tr key={d.date}>
                  <td className="text-left">{dateLabel(d.date)}</td>
                  <td>{d.created}</td>
                  <td>{d.completed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </details>
  );
}

function DeadlineSummary({
  deadlines,
}: Pick<DashboardStatistics, "deadlines">) {
  const omissions = deadlines.without_deadline + deadlines.uncertain_precision;
  return (
    <div className="mt-3 border-t border-neutral-200 pt-3 text-xs dark:border-neutral-800">
      <span className="font-medium">
        Cumplimiento de plazos · {percent(deadlines.percent)}
      </span>
      <p className="text-neutral-600 dark:text-neutral-400">
        {deadlines.assessed
          ? `${deadlines.on_time} de ${deadlines.assessed} cierres evaluados a tiempo.`
          : "Sin cierres evaluables en el periodo."}
        {omissions > 0 && ` ${omissions} sin plazo o precisión suficiente.`}
        {deadlines.without_finish_evidence > 0 &&
          ` Sin fin acreditado en el alcance: ${deadlines.without_finish_evidence}.`}
      </p>
    </div>
  );
}

export default function Timeline({
  timeline,
  deadlines,
}: Pick<DashboardStatistics, "timeline" | "deadlines">) {
  const theme = useChartTheme();
  const created = timeline.map((day) => day.created);
  const completed = timeline.map((day) => day.completed);
  const series = [
    {
      label: "Creadas",
      data: created,
      borderColor: theme.isDark ? "#93c5fd" : "#2563eb",
      borderDash: [5, 3],
    },
    {
      label: "Completadas",
      data: completed,
      borderColor: theme.isDark ? "#5eead4" : "#0f766e",
      fill: true,
      backgroundColor: theme.isDark ? "#14b8a620" : "#14b8a615",
    },
  ];
  const first = timeline.at(0),
    last = timeline.at(-1);
  return (
    <Panel
      title="Actividad de tareas"
      className="@3xl:col-span-7 @min-[90rem]:col-span-5"
      action={
        first &&
        last && (
          <span className="text-xs text-neutral-600 dark:text-neutral-400">
            {dateLabel(first.date)} – {dateLabel(last.date)}
          </span>
        )
      }
    >
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {series.map((s) => (
          <span key={s.label} className="flex items-center gap-1.5">
            <span
              className="w-4 border-t-2"
              style={{
                borderColor: s.borderColor,
                borderStyle: s.borderDash ? "dashed" : "solid",
              }}
            />
            {s.label}{" "}
            <strong className="font-semibold ">
              {count.format(s.data.reduce((a, b) => a + b, 0))}
            </strong>
          </span>
        ))}
      </div>
      {created.some(Boolean) || completed.some(Boolean) ? (
        <>
          <div className="relative h-44 min-w-0 @3xl:h-48">
            <Line
              aria-label="Tareas creadas y completadas por día"
              role="img"
              data={{
                labels: timeline.map((d) => dateLabel(d.date)),
                datasets: series.map((s) => ({
                  ...s,
                  borderWidth: 2,
                  pointRadius: 0,
                  pointHoverRadius: 4,
                })),
              }}
              options={{
                ...buildLineOptions(theme.isDark, 7),
                animation: false,
              }}
            />
          </div>
          <DailyFigures timeline={timeline} />
        </>
      ) : (
        <p className="py-4 text-sm text-neutral-600 dark:text-neutral-400">
          Sin altas ni cierres registrados en el periodo.
        </p>
      )}
      <DeadlineSummary deadlines={deadlines} />
    </Panel>
  );
}
