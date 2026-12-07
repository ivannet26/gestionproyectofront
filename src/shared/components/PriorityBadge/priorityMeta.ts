export interface PriorityMeta {
  code: number;
  label: string;
  textClass: string;
}

export const TASK_PRIORITIES: Record<number, PriorityMeta> = {
  1: { code: 1, label: "Urgente", textClass: "text-[#be2937]" },
  2: { code: 2, label: "Alta", textClass: "text-[#a66a08]" },
  3: { code: 3, label: "Normal", textClass: "text-[#4267c5]" },
  4: { code: 4, label: "Baja", textClass: "text-[#707b80]" },
};

const FALLBACK_PRIORITY: PriorityMeta = {
  code: 0,
  label: "Sin prioridad",
  textClass: "text-neutral-400 dark:text-neutral-500",
};

export function getPriority(code?: number | null): PriorityMeta {
  return (code ? TASK_PRIORITIES[code] : undefined) ?? FALLBACK_PRIORITY;
}
