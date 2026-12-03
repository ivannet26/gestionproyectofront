function initialOf(part: string): string {
  return (
    Array.from(part).find((char) => /[\p{L}\p{N}]/u.test(char)) ?? ""
  );
}

export function avatarFor(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/\s+/u)
    .map(initialOf)
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toLocaleUpperCase("es");
}

export const avatarInitials = avatarFor;
