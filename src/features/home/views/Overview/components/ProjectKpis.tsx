import type { ProjectChartsSummary } from "../../../../../core/interfaces/projectOverview.interface";
import { buildKpiItems } from "../utils/kpiItems";

interface Props {
  summary: ProjectChartsSummary;
}

export default function ProjectKpis({ summary }: Props) {
  const items = buildKpiItems(summary);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(
        ({ label, value, detail, progress, accentBar, footer, Icon }) => (
          <div
            key={label}
            className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
              <Icon className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              <span>{label}</span>
            </div>
            <div className="my-2.5">
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-medium  text-neutral-800 dark:text-neutral-100">
                  {value}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {detail}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                <div
                  className={
                    accentBar
                      ? "h-full rounded-full bg-[var(--accent-btn)]"
                      : "h-full rounded-full bg-neutral-400 dark:bg-neutral-600"
                  }
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {footer}
            </p>
          </div>
        ),
      )}
    </div>
  );
}
