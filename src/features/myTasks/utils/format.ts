const shortDate = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
});

const fullDate = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const parsed = new Date(value.includes("T") ? value : `${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatShortDate(value: string | null): string {
  const parsed = parseDate(value);
  return parsed ? shortDate.format(parsed) : "—";
}

export function formatFullDate(value: string | null): string {
  const parsed = parseDate(value);
  return parsed ? fullDate.format(parsed) : "—";
}

export function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Buenos días";
  if (hour < 18) return "Buenas tardes";
  return "Buenas noches";
}
