import Avatar from "../../../shared/components/Avatar/Avatar";
import Input from "../../../shared/components/Input/Input";
import { useProfileSettings } from "./useProfileSettings";

export default function ProfileSettings() {
  const settings = useProfileSettings();

  const onEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") e.currentTarget.blur();
  };

  return (
    <div className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800">
      <div className="flex items-center justify-between gap-6 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-neutral-700 dark:text-neutral-200 font-medium">
            Foto de Perfil
          </p>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Tu imagen de perfil en formato WEBP o JPEG.
          </p>
        </div>
        <div className="flex w-56 shrink-0 justify-end">
          <Avatar
            name={settings.currentName}
            size="xl"
            className="rounded-full"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-6 py-3">
        <p className="min-w-0 flex-1 text-xs text-neutral-700 dark:text-neutral-200 font-medium">
          Nombres
        </p>
        <Input
          autoComplete="given-name"
          className="w-50!"
          maxLength={100}
          required
          value={settings.firstName}
          onChange={(e) => settings.updateFirstName(e.target.value)}
          onBlur={() => void settings.saveFirstName()}
          onKeyDown={onEnter}
        />
      </div>

      <div className="flex items-center justify-between gap-6 py-3">
        <p className="min-w-0 flex-1 text-xs text-neutral-700 dark:text-neutral-200 font-medium">
          Apellidos
        </p>
        <Input
          autoComplete="family-name"
          className="w-50!"
          maxLength={120}
          value={settings.lastName}
          onChange={(e) => settings.updateLastName(e.target.value)}
          onBlur={() => void settings.saveLastName()}
          onKeyDown={onEnter}
        />
      </div>

      <div className="flex items-center justify-between gap-6 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-neutral-700 dark:text-neutral-200 font-medium">
            Correo electronico
          </p>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Correo para iniciar sesion.
          </p>
        </div>
        <Input
          type="email"
          className="w-50!"
          autoComplete="email"
          maxLength={254}
          required
          value={settings.email}
          onChange={(e) => settings.updateEmail(e.target.value)}
          onBlur={() => void settings.saveEmail()}
          onKeyDown={onEnter}
        />
      </div>

      <div className="flex items-center justify-between gap-6 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-neutral-700 dark:text-neutral-200 font-medium">
            Jornada laboral semanal
          </p>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Horas disponibles por semana.
          </p>
        </div>
        <Input
          type="number"
          className="w-50!"
          min="0.01"
          max="168"
          step="0.5"
          value={settings.weeklyHours}
          onChange={(e) => settings.updateWeeklyHours(e.target.value)}
          onBlur={() => void settings.saveWeeklyHours()}
          onKeyDown={onEnter}
        />
      </div>

      <div className="flex items-center justify-between gap-6 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-neutral-700 dark:text-neutral-200 font-medium">
            Contrasena de acceso
          </p>
        </div>
        <Input
          className="w-50!"
          type="password"
          autoComplete="new-password"
          placeholder="Nueva contrasena"
          value={settings.password}
          onChange={(e) => settings.setPassword(e.target.value)}
          onBlur={() => void settings.savePassword()}
          onKeyDown={onEnter}
        />
      </div>
    </div>
  );
}
