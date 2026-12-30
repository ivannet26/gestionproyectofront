import { useLayoutEffect, useRef, useState } from "react";
import { ApiError, getSessionUser, sessionVersion } from "../../../../core/api/httpClient";
import { getGanttPdf } from "../../../../core/services/projectService";
import { useToast } from "../../../../hooks/useToast";
import { projectToday } from "../../utils/taskGrouping";
import type { Project } from "../../types";
import { downloadPdf, exportError, isPdf, pdfName } from "./ganttDownload";

export function useGanttExport(project: Project, hasChanges: () => boolean) {
  const { addToast } = useToast();
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);

  useLayoutEffect(() => () => {
    active.current?.abort();
    active.current = null;
  }, [project.id]);

  async function exportPdf() {
    if (active.current) return;
    if (hasChanges()) {
      addToast({ icon: "info", title: "Termina los cambios pendientes antes de exportar." });
      return;
    }
    const request = new AbortController();
    const epoch = sessionVersion();
    active.current = request;
    setBusy(true);
    try {
      const { file, disposition } = await getGanttPdf(project.id, request.signal);
      const valid = await isPdf(file);
      if (request.signal.aborted || sessionVersion() !== epoch) return;
      if (!valid) {
        addToast({ icon: "error", title: "El archivo recibido no es un PDF válido." });
        return;
      }
      downloadPdf(file, pdfName(disposition, project.name, projectToday()));
      addToast({ icon: "success", title: "Descarga del PDF iniciada" });
    } catch (error) {
      const expired = error instanceof ApiError && error.status === 401 && !getSessionUser();
      if (!request.signal.aborted && (expired || sessionVersion() === epoch))
        addToast({ icon: "error", title: exportError(error) });
    } finally {
      if (active.current === request) {
        active.current = null;
        setBusy(false);
      }
    }
  }

  return { busy, exportPdf };
}
