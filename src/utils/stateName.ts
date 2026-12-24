export function uppercaseStateName(value: string): string {
  return value.toLocaleUpperCase("es");
}

export function normalizeStateName(value: string): string {
  return uppercaseStateName(value.trim());
}
