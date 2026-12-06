const avatarColors = [
  "bg-red-600",
  "bg-orange-600",
  "bg-amber-600",
  "bg-indigo-600",
  "bg-green-600",
  "bg-emerald-600",
  "bg-teal-600",
  "bg-sky-600",
  "bg-blue-600",
  "bg-indigo-600",
  "bg-violet-600",
  "bg-purple-600",
  "bg-teal-600",
  "bg-rose-600",
  "bg-neutral-600",
];

function colorIndex(value: string): number {
  const initial = value
    .trim()
    .charAt(0)
    .toLowerCase()
    .normalize("NFD")
    .charAt(0);
  const offset = initial ? initial.charCodeAt(0) - 97 : 0;

  return (
    ((offset % avatarColors.length) + avatarColors.length) % avatarColors.length
  );
}

export function initialColor(value: string): string {
  return avatarColors[colorIndex(value)];
}
