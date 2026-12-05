export function requiresCreationReason(stateCode: string) {
  return stateCode === "BLOQUEADA" || stateCode === "CANCELADA";
}
