export interface AccentOption {
  id: string;
  name: string;
  color: string;
}

export const ACCENT_OPTIONS: AccentOption[] = [
  { id: "default", name: "Predeterminado", color: "#262626" },
  { id: "blue", name: "Azul", color: "#2563eb" },
  { id: "indigo", name: "Indigo", color: "#4f46e5" },
  { id: "violet", name: "Violeta", color: "#7c3aed" },
  { id: "purple", name: "Morado", color: "#9333ea" },
  { id: "pink", name: "Pink", color: "#db2777" },
  { id: "rose", name: "Rosa", color: "#e11d48" },
  { id: "orange", name: "Naranja", color: "#ea580c" },
  { id: "amber", name: "Ambar", color: "#d97706" },
  { id: "emerald", name: "Esmeralda", color: "#059669" },
  { id: "teal", name: "Teal", color: "#0d9488" },
];
