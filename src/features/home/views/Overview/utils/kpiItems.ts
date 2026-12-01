import type { ComponentType } from "react";
import type { ProjectChartsSummary } from "../../../../../core/interfaces/projectOverview.interface";
import ActivityIcon from "../../../../../shared/icons/ActivityIcon";
import ClockIcon from "../../../../../shared/icons/ClockIcon";
import HourglassIcon from "../../../../../shared/icons/HourglassIcon";
import AlertIcon from "../../../../../shared/icons/states/AlertIcon";
import CheckIcon from "../../../../../shared/icons/states/CheckIcon";
import type { IconProps } from "../../../../../shared/icons/types";

export interface KpiItem {
  label: string;
  value: string;
  detail: string;
  progress: number;
  accentBar: boolean;
  footer: string;
  Icon: ComponentType<IconProps>;
}

function formatMinutes(minutes: number): string {
  if (!minutes || minutes <= 0) return "0h";
  const hours = Math.floor(minutes / 60);
  const remMin = minutes % 60;
  if (hours === 0) return `${remMin}m`;
  if (remMin === 0) return `${hours}h`;
  return `${hours}h ${remMin}m`;
}

export function buildKpiItems(summary: ProjectChartsSummary): KpiItem[] {
  const totalTasks = summary.total_tasks || 1;
  const completionPercent = Math.min(
    100,
    Math.round(summary.completion_percent),
  );
  const activePercent = Math.min(
    100,
    Math.round((summary.in_progress_tasks / totalTasks) * 100),
  );
  const overdueCount = summary.overdue_tasks ?? 0;
  const onTimePercent = Math.max(
    0,
    100 - Math.round((overdueCount / totalTasks) * 100),
  );
  const hasEstimatedTime = summary.estimated_minutes_total > 0;
  const estimatedConsumedPercent = hasEstimatedTime
    ? Math.min(
        100,
        Math.round(
          (summary.estimated_minutes_completed /
            summary.estimated_minutes_total) *
            100,
        ),
      )
    : 0;
  const remainingMinutes = Math.max(
    0,
    summary.estimated_minutes_total - summary.estimated_minutes_completed,
  );

  return [
    {
      label: "Avance global",
      value: `${completionPercent}%`,
      detail: `${summary.completed_tasks}/${summary.total_tasks} tareas`,
      progress: completionPercent,
      accentBar: true,
      footer: `Progreso medio: ${Math.round(summary.average_progress)}%`,
      Icon: ActivityIcon,
    },
    {
      label: "Tareas activas",
      value: `${activePercent}%`,
      detail: `${summary.in_progress_tasks}/${summary.total_tasks} tareas`,
      progress: activePercent,
      accentBar: false,
      footer: `${summary.not_started_tasks} sin iniciar · ${summary.closed_tasks} cerradas`,
      Icon: ClockIcon,
    },
    {
      label: "Entregas a tiempo",
      value: `${onTimePercent}%`,
      detail: `${overdueCount} ${overdueCount === 1 ? "vencida" : "vencidas"}`,
      progress: onTimePercent,
      accentBar: false,
      footer:
        overdueCount > 0
          ? `${Math.max(0, summary.total_tasks - overdueCount)}/${summary.total_tasks} en plazo`
          : "Sin tareas vencidas",
      Icon: overdueCount > 0 ? AlertIcon : CheckIcon,
    },
    {
      label: "Esfuerzo estimado",
      value: `${estimatedConsumedPercent}%`,
      detail: `${formatMinutes(summary.estimated_minutes_completed)} / ${formatMinutes(summary.estimated_minutes_total)}`,
      progress: estimatedConsumedPercent,
      accentBar: false,
      footer: hasEstimatedTime
        ? `${formatMinutes(remainingMinutes)} restante`
        : "Sin estimación",
      Icon: HourglassIcon,
    },
  ];
}
