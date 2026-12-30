import type { Project } from "../../types";
import { GanttIconButton } from "./GanttControl";
import { useGanttExport } from "./useGanttExport";

export default function GanttExportButton({
  project,
  hasChanges,
}: {
  project: Project;
  hasChanges: () => boolean;
}) {
  const { busy, exportPdf } = useGanttExport(project, hasChanges);
  return (
    <GanttIconButton
      label="Exportar PDF del proyecto completo, sin filtros"
      aria-busy={busy}
      disabled={busy}
      onClick={exportPdf}
    >
      {busy ? (
        <span className="block size-4 rounded bg-neutral-200 dark:bg-neutral-700" />
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
        </svg>
      )}
    </GanttIconButton>
  );
}
