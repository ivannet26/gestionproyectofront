export default function ProjectPermissions({ enabled, onChange, disabled, error }: {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  disabled?: boolean;
  error?: string;
}) {
  return (
    <div className="grid gap-1.5 border-y border-neutral-200 py-3 dark:border-neutral-700">
      <div className="flex items-center justify-between gap-4">
        <span className="font-medium">Permiso de Trabajador</span>
        <button
          id="project-permission"
          type="button"
          role="switch"
          aria-label="Permitir edición en el proyecto"
          aria-checked={enabled}
          aria-invalid={!!error}
          aria-describedby="project-permission-hint"
          disabled={disabled}
          onClick={() => onChange(!enabled)}
          className="w-11 shrink-0 cursor-pointer rounded-md bg-neutral-300 p-1 aria-checked:bg-neutral-800 dark:bg-neutral-700 dark:aria-checked:bg-neutral-100"
        >
          <span
            aria-hidden="true"
            className="block size-4 rounded-full bg-white in-aria-checked:ml-auto dark:in-aria-checked:bg-neutral-800"
          />
        </button>
      </div>
      <span className="font-medium">
        {enabled ? "Edición" : "Solo lectura"}
      </span>
      <p
        id="project-permission-hint"
        className="text-neutral-600 dark:text-neutral-400"
      >
        {enabled
          ? "Los colaboradores pueden crear tareas propias y cambiar estados autorizados."
          : "Los colaboradores pueden consultar la información del proyecto."}
      </p>
      {error && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
