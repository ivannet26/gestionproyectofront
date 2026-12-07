function storageKey(userId: number) {
  return `gm:last-project:${userId}`;
}

export function readLastProject(userId: number) {
  try {
    return localStorage.getItem(storageKey(userId));
  } catch {
    return null;
  }
}

export function rememberLastProject(userId: number, projectId: number) {
  try {
    localStorage.setItem(storageKey(userId), String(projectId));
  } catch {
    // Projects remain accessible when browser storage is unavailable.
  }
}
