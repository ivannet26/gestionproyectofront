import { useEffect } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { rememberLastProject } from "../utils/lastProject";

export function useRememberProject(projectId: number | undefined) {
  const { user } = useAuth();
  useEffect(() => {
    if (user?.role === "TRABAJADOR" && projectId !== undefined) {
      rememberLastProject(user.id, projectId);
    }
  }, [projectId, user?.id, user?.role]);
}
