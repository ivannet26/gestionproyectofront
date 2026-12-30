export interface PriorityMeta {
  code: number;
  label: string;
  textClass: string;
}

export const TASK_PRIORITIES: Record<number, PriorityMeta> = {
  1: { code: 1, label: "Urgente", textClass: "text-[#f05260]" },
  2: { code: 2, label: "Alta", textClass: "text-[#d99a28]" },
  3: { code: 3, label: "Normal", textClass: "text-[#6085ed]" },
  4: { code: 4, label: "Baja", textClass: "text-[#9aa5aa]" },
};

const FALLBACK_PRIORITY: PriorityMeta = {
  code: 0,
  label: "Sin prioridad",
  textClass: "",
};

export function getPriority(code?: number | null): PriorityMeta {
  return (code ? TASK_PRIORITIES[code] : undefined) ?? FALLBACK_PRIORITY;
}
