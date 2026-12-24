import type { Theme } from "../../../hooks/useTheme";
import type { AccentOption } from "../../../hooks/useAccentColor";
import DarkThemeIcon from "../../../shared/icons/theme/DarkThemeIcon";
import LightThemeIcon from "../../../shared/icons/theme/LightThemeIcon";
import SystemThemeIcon from "../../../shared/icons/theme/SystemThemeIcon";
import { useAppearanceSettings } from "./useAppearanceSettings";

const THEME_OPTIONS: Array<{ value: Theme; label: string }> = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
  { value: "system", label: "Automatico" },
];

const THEME_ICONS = {
  dark: DarkThemeIcon,
  light: LightThemeIcon,
  system: SystemThemeIcon,
} as const;

export default function AppearanceSettings() {
  const { theme, setTheme, accent, setAccent, options } =
    useAppearanceSettings();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-sm  text-neutral-800 dark:text-neutral-100">
            Modo de visualizacion
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Elige el tema de tu preferencia o de forma automatica.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {THEME_OPTIONS.map((option) => {
            const active = theme === option.value;
            const Icon = THEME_ICONS[option.value];

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                className={`flex flex-col items-start gap-2.5 text-xs ${
                  active
                    ? "text-neutral-900 dark:text-neutral-100"
                    : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
                }`}
              >
                <Icon
                  className={`h-full w-full rounded-lg ${
                    active
                      ? "ring-2 ring-(--accent-btn) ring-offset-2 ring-offset-white dark:ring-offset-neutral-900"
                      : ""
                  }`}
                />
                <span className="ml-1">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-sm  text-neutral-800 dark:text-neutral-100">
            Color de acento
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Elige tu color preferido para los controles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {options.map((color: AccentOption) => {
            const active = accent === color.id;
            const isDefault = color.id === "default";

            return (
              <button
                key={color.id}
                type="button"
                data-accent={isDefault ? undefined : color.id}
                onClick={() => setAccent(color.id)}
                className={`flex size-6 items-center justify-center rounded-full ring-offset-2 ring-offset-white dark:ring-offset-neutral-900 ${
                  isDefault
                    ? "border border-neutral-300 bg-neutral-900 dark:border-neutral-700 dark:bg-neutral-100"
                    : "bg-(--accent-btn)"
                } ${active ? "ring-2 ring-neutral-800 dark:ring-neutral-200" : ""}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

