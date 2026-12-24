import { useEffect, useState } from "react";
import type {
  ChartData as ChartJsData,
  ChartOptions,
  ScriptableContext,
} from "chart.js";
import type { ChartData } from "../../../../../core/interfaces/projectOverview.interface";

const MONTHS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

const STATUS_COLORS: Record<string, string> = {
  completada: "#22c55e",
  completadas: "#22c55e",
  done: "#22c55e",
  cerrado: "#16a34a",
  cerrada: "#16a34a",
  cerradas: "#16a34a",
  closed: "#16a34a",
  "en curso": "#3b82f6",
  "en proceso": "#3b82f6",
  proceso: "#3b82f6",
  progreso: "#3b82f6",
  activa: "#3b82f6",
  activas: "#3b82f6",
  bloqueada: "#ef4444",
  bloqueado: "#ef4444",
  "en revisión": "#a855f7",
  "en revision": "#a855f7",
  revisión: "#a855f7",
  revision: "#a855f7",
  review: "#a855f7",
  pendiente: "#64748b",
  pendientes: "#64748b",
  "por hacer": "#64748b",
  todo: "#64748b",
  "no iniciada": "#64748b",
  "no iniciadas": "#64748b",
  cancelada: "#737373",
  cancelado: "#737373",
};

export interface ChartTheme {
  isDark: boolean;
  accent: string;
}

function resolveCssColor(varName: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  if (!raw) return fallback;
  if (/^(#|rgb)/i.test(raw)) return raw;
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) return fallback;
  ctx.fillStyle = raw;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

function withAlpha(color: string, alpha: number): string {
  const rgbMatch = color.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${alpha})`;
  }
  const hex = color.replace("#", "");
  if (hex.length === 6) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(115, 115, 115, ${alpha})`;
}

function createAreaGradient(color: string, topAlpha: number) {
  return (context: ScriptableContext<"line">) => {
    const { ctx, chartArea } = context.chart;
    if (!chartArea) return withAlpha(color, topAlpha);
    const gradient = ctx.createLinearGradient(
      0,
      chartArea.top,
      0,
      chartArea.bottom,
    );
    gradient.addColorStop(0, withAlpha(color, topAlpha));
    gradient.addColorStop(1, withAlpha(color, 0));
    return gradient;
  };
}

function readChartTheme(): ChartTheme {
  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");
  const fallback = isDark ? "#f5f5f5" : "#262626";
  return {
    isDark,
    accent: resolveCssColor("--accent-btn", fallback),
  };
}

export function useChartTheme(): ChartTheme {
  const [theme, setTheme] = useState<ChartTheme>(readChartTheme);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(readChartTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-accent"],
    });
    return () => observer.disconnect();
  }, []);

  return theme;
}

function formatDateLabel(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const mIdx = parseInt(parts[1], 10) - 1;
  return `${parseInt(parts[2], 10)} ${MONTHS[mIdx] ?? parts[1]}`;
}

function getStatusColor(label: string, colors?: Record<string, string>): string {
  const norm = label.toLowerCase().trim();
  if (colors?.[norm]) return colors[norm];
  for (const [key, color] of Object.entries(STATUS_COLORS)) {
    if (norm.includes(key)) return color;
  }
  return "#A6A6A6";
}

export function buildTimelineData(
  timeline: ChartData | undefined,
  theme: ChartTheme,
): ChartJsData<"line"> | null {
  if (!timeline) return null;
  const secondaryColor = theme.isDark ? "#737373" : "#a3a3a3";
  const createdDataset =
    timeline.datasets.find((d) => d.label.toLowerCase().includes("cread")) ??
    timeline.datasets[0];
  const completedDataset =
    timeline.datasets.find((d) => d.label.toLowerCase().includes("complet")) ??
    timeline.datasets[1];

  return {
    labels: timeline.labels.map(formatDateLabel),
    datasets: [
      {
        label: "Creadas",
        data: createdDataset?.data ?? [],
        borderColor: secondaryColor,
        backgroundColor: createAreaGradient(secondaryColor, 0.14),
        fill: true,
        tension: 0.35,
        borderWidth: 1.75,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBorderWidth: 0,
        pointBackgroundColor: secondaryColor,
        pointHitRadius: 10,
      },
      {
        label: "Completadas",
        data: completedDataset?.data ?? [],
        borderColor: theme.accent,
        backgroundColor: createAreaGradient(
          theme.accent,
          theme.isDark ? 0.22 : 0.16,
        ),
        fill: true,
        tension: 0.35,
        borderWidth: 1.75,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBorderWidth: 0,
        pointBackgroundColor: theme.accent,
        pointHitRadius: 10,
      },
    ],
  };
}

export function buildStatusPieData(
  distribution: ChartData | undefined,
  colors?: Record<string, string>,
): ChartJsData<"pie"> | null {
  if (!distribution) return null;

  return {
    labels: distribution.labels,
    datasets: [
      {
        data: distribution.datasets[0]?.data ?? [],
        backgroundColor: distribution.labels.map((label) => getStatusColor(label, colors)),
        borderWidth: 0,
        hoverBorderWidth: 0,
        spacing: 2,
        borderRadius: 3,
        hoverOffset: 3,
      },
    ],
  };
}

export function buildLineOptions(isDark: boolean, dateTicks?: number): ChartOptions<"line"> {
  const textColor = isDark ? "#a3a3a3" : "#737373";
  const gridColor = isDark
    ? "rgba(255, 255, 255, 0.06)"
    : "rgba(0, 0, 0, 0.05)";

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? "#262626" : "#171717",
        titleColor: "#f5f5f5",
        bodyColor: "#d4d4d4",
        padding: 10,
        cornerRadius: 8,
        bodyFont: { size: 12 },
        titleFont: { size: 12 },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: textColor, font: { size: 11 }, ...(dateTicks && { maxTicksLimit: dateTicks, maxRotation: 0 }) },
      },
      y: {
        grid: { color: gridColor },
        border: { display: false },
        ticks: {
          color: textColor,
          font: { size: 11 },
          maxTicksLimit: 10,
          precision: 0,
        },
        beginAtZero: true,
      },
    },
  };
}

export function buildPieOptions(isDark: boolean): ChartOptions<"pie"> {
  const textColor = isDark ? "#a3a3a3" : "#737373";

  return {
    responsive: true,
    maintainAspectRatio: false,
    radius: "82%",
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: textColor,
          boxWidth: 6,
          boxHeight: 6,
          usePointStyle: true,
          pointStyle: "circle",
          font: { size: 11 },
          padding: 10,
        },
      },
      tooltip: {
        backgroundColor: isDark ? "#262626" : "#171717",
        titleColor: "#f5f5f5",
        bodyColor: "#d4d4d4",
        padding: 10,
        cornerRadius: 8,
        bodyFont: { size: 12 },
        titleFont: { size: 12 },
      },
    },
  };
}
