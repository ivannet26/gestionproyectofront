import Button from "../../../shared/components/Button/Button";

export default function ManualHeader() {
  return (
    <header className="manual-no-print flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
      <div className="min-w-0">
        <h1 className="text-lg font-medium text-neutral-800 dark:text-neutral-100">
          Manual de usuario
        </h1>
        <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
          Guía práctica de uso para Trabajador y Administrador.
        </p>
      </div>
      <div className="flex flex-col items-start gap-1 sm:items-end">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => window.print()}
        >
          Descargar PDF
        </Button>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Se abrirá el diálogo de impresión del navegador. Elige Guardar como PDF.
        </p>
      </div>
    </header>
  );
}
