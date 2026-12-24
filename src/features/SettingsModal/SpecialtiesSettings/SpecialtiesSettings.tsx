import Button from "../../../shared/components/Button/Button";
import Select from "../../../shared/components/Select/Select";
import XIcon from "../../../shared/icons/actions/XIcon";
import { useSpecialtiesSettings } from "./useSpecialtiesSettings";

export default function SpecialtiesSettings() {
  const settings = useSpecialtiesSettings();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-sm text-neutral-800 dark:text-neutral-100">
            Especialidades
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Agrega las especialidades que mejor describen tu perfil.
          </p>
        </div>

        {settings.specialties.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            No tienes especialidades agregadas.
          </p>
        ) : (
          <ul className="flex list-none flex-wrap gap-2 p-0">
            {settings.specialties.map((item) => (
              <li
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              >
                <span>{item.name}</span>
                <span className="text-neutral-400 dark:text-neutral-500">
                  {item.level === 1 ? "Basico" : item.level === 2 ? "Intermedio" : "Avanzado"}
                </span>
                <button
                  type="button"
                  disabled={settings.saving}
                  onClick={() => settings.removeSpecialty(item)}
                  className="inline-flex items-center rounded-full p-0.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-700 disabled:cursor-not-allowed dark:hover:bg-neutral-700 dark:hover:text-neutral-200"
                >
                  <XIcon className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-sm text-neutral-800 dark:text-neutral-100">
            Agregar especialidad
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Selecciona una especialidad y su nivel.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <Select
              value={settings.selectedSpecialty}
              onChange={(e) => settings.setSelectedSpecialty(e.target.value)}
              disabled={settings.saving || settings.catalog.length === 0}
            >
              <option value="">Seleccionar especialidad...</option>
              {settings.catalog.map((specialty) => (
                <option key={specialty.id} value={specialty.id}>
                  {specialty.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-full sm:w-40">
            <Select
              value={settings.selectedLevel}
              onChange={(e) => settings.setSelectedLevel(e.target.value)}
              disabled={settings.saving}
            >
              <option value="1">Nivel basico</option>
              <option value="2">Nivel intermedio</option>
              <option value="3">Nivel avanzado</option>
            </Select>
          </div>
          <Button
            type="button"
            disabled={!settings.selectedSpecialty || settings.saving}
            onClick={settings.addSpecialty}
          >
            {settings.saving ? "Guardando..." : "Agregar"}
          </Button>
        </div>
      </div>
    </div>
  );
}

