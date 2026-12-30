import { useRef } from "react";
import { manualChapters } from "./content";
import { useManualToc } from "./useManualToc";
import ManualToc from "./components/ManualToc";
import ManualPrintCover from "./components/ManualPrintCover";
import ManualArticle from "./components/ManualArticle";
import Button from "../../shared/components/Button/Button";

export default function ManualPage() {
  const scrollRootRef = useRef<HTMLDivElement>(null);
  const { activeId, mobileOpen, toggleMobile, navigateTo } = useManualToc(
    manualChapters,
    scrollRootRef,
  );

  return (
    <div
      ref={scrollRootRef}
      className="manual-scroll h-full min-h-0 overflow-y-auto bg-white dark:bg-neutral-950"
    >
      <div className="manual-layout mx-auto flex max-w-7xl flex-col gap-8 px-6 py-8 lg:flex-row lg:gap-16 lg:px-10 lg:py-12">
        <ManualToc
          chapters={manualChapters}
          activeId={activeId}
          mobileOpen={mobileOpen}
          onToggleMobile={toggleMobile}
          onSelect={navigateTo}
        />

        <div className="min-w-0 flex-1">
          <div className="manual-no-print mb-10 border-b border-neutral-200 pb-6 dark:border-neutral-800">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-2xl font-semibold tracking-tight text-neutral-800 dark:text-neutral-50">
                Manual de usuario
              </h1>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
              >
                Descargar PDF
              </Button>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
              <strong className="font-semibold text-neutral-800 dark:text-neutral-100">
                Gestión de Proyectos
              </strong>{" "}
              centraliza el trabajo de tu organización por áreas: proyectos, tareas, equipos y convocatorias internas. Aquí encuentras los permisos de cada rol, el uso de cada vista y las reglas que definen quién puede crear, editar, mover o concluir trabajo.
            </p>
          </div>

          <ManualPrintCover chapters={manualChapters} />
          <ManualArticle chapters={manualChapters} />
        </div>
      </div>
    </div>
  );
}
