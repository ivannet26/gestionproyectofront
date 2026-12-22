import type { ProjectStateCode } from "../../../core/interfaces/project.interface";

export const projectStates = [
  { code: "PENDIENTE", label: "Sin iniciar" },
  { code: "EN_CURSO", label: "En curso" },
  { code: "COMPLETADO", label: "Concluido" },
] as const satisfies readonly { code: ProjectStateCode; label: string }[];

export function projectStateLabel(code: string) {
  if (code === "PUBLICADO") return "Publicado";
  if (code === "INCONCLUSO") return "Inconcluso";
  if (code === "ARCHIVADO") return "Archivado";
  return projectStates.find((state) => state.code === code)?.label ?? code;
}
