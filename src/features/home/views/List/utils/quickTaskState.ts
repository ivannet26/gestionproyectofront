import type { Project } from "../../../../../core/interfaces/task.interface";
import { requiresCreationReason } from "../../../utils/taskCreationReason";

export function quickTaskState(
  project: Project,
  groupCode?: string,
  hasAssignees = false,
) {
  const states = project.task_states.states;
  const isInitial = (category?: string, code?: string) =>
    category === "NO_INICIADO" ||
    category === "not_started" ||
    (!category && code === "PENDIENTE");

  const initial = states.find((state) => isInitial(state.category, state.code));
  const group = states.find(
    (state) => state.code === groupCode || state.name === groupCode,
  );
  if (!group || !project.permissions.manage) return initial;
  if (requiresCreationReason(group.code)) return initial;
  return isInitial(group.category, group.code) ||
    group.code === "OBSERVADA" ||
    hasAssignees
    ? group
    : initial;
}
