import type { ManualChapter } from "../types";

interface ManualPrintCoverProps {
  chapters: ManualChapter[];
}

export default function ManualPrintCover({ chapters }: ManualPrintCoverProps) {
  return (
    <div className="manual-print-only mb-8 border-b border-neutral-300 pb-6">
      <p className="text-xs font-medium text-neutral-500">
        Gestión de Proyectos
      </p>
      <h1 className="mt-1 text-2xl font-medium text-neutral-800">
        Manual de usuario
      </h1>
      <p className="mt-2 text-sm text-neutral-600">
        Guía de referencia para usuarios finales con roles Administrador y Trabajador.
      </p>

      <div className="mt-6">
        <h2 className="text-sm font-medium text-neutral-800">Índice de contenidos</h2>
        <ol className="mt-2 space-y-1 text-xs text-neutral-700">
          {chapters.map((chapter) => (
            <li key={chapter.id}>
              <span className="font-medium">{chapter.number}.</span> {chapter.title}
              {chapter.adminOnly ? " (Administrador)" : ""}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
