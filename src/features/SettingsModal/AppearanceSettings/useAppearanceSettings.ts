import type { Theme } from "../../../hooks/useTheme";
import { useAccentColor } from "../../../hooks/useAccentColor";
import { useTheme } from "../../../hooks/useTheme";
import { useToast } from "../../../hooks/useToast";

export function useAppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const { accent, setAccent, options } = useAccentColor();
  const { addToast } = useToast();

  return {
    theme,
    setTheme: (value: Theme) => {
      if (value === theme) return;
      setTheme(value);
      addToast({ icon: "success", title: "Tema actualizado" });
    },
    accent,
    setAccent: (value: string) => {
      if (value === accent) return;
      setAccent(value);
      addToast({ icon: "success", title: "Color de acento actualizado" });
    },
    options,
  };
}
