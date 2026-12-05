import { useLoading } from "../../../hooks/useLoading";

export function GlobalLoading({ show }: { show?: boolean } = {}) {
  const { isLoading } = useLoading();

  if (!(show ?? isLoading)) return null;

  const isDark = document.documentElement.classList.contains("dark");

  return (
    <aside
      role="status"
      aria-label="Cargando contenido"
      className="flex h-full min-h-0 w-full items-center justify-center"
    >
      <video
        src={isDark ? "/loading-dark.webm" : "/loading.webm"}
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="size-16"
      />
    </aside>
  );
}
