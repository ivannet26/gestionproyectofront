import { useCallback, useEffect, useState } from "react";
import { ACCENT_OPTIONS } from "../utils/accent";
export type { AccentOption } from "../utils/accent";
export { ACCENT_OPTIONS };

const STORAGE_KEY = "accent_color";
const DEFAULT_ACCENT = "default";

function applyAccent(id: string) {
  const match = ACCENT_OPTIONS.find((c) => c.id === id) ?? ACCENT_OPTIONS[0];
  document.documentElement.setAttribute("data-accent", match.id);
}

if (typeof window !== "undefined") {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) ?? DEFAULT_ACCENT;
    applyAccent(stored);
  } catch {
    applyAccent(DEFAULT_ACCENT);
  }
}

export function useAccentColor() {
  const [accent, setAccentState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && ACCENT_OPTIONS.some((c) => c.id === stored)) {
        return stored;
      }
    } catch {
      return DEFAULT_ACCENT;
    }
    return DEFAULT_ACCENT;
  });

  useEffect(() => {
    applyAccent(accent);
  }, [accent]);

  const setAccent = useCallback((id: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      void 0;
    }
    setAccentState(id);
    applyAccent(id);
  }, []);

  const currentOption =
    ACCENT_OPTIONS.find((c) => c.id === accent) ?? ACCENT_OPTIONS[0];

  return {
    accent,
    setAccent,
    currentOption,
    options: ACCENT_OPTIONS,
  };
}
