import { useDetailPanel } from "./useDetailPanel";
import ProjectPanel from "../../home/components/ProjectPanel";
import TeamPanel from "../../teams/components/TeamPanel";
import WorkerPanel from "../../teams/components/WorkerPanel";

export default function DetailPanelHost() {
  const { selection, close } = useDetailPanel();
  if (!selection) return null;
  if (selection.kind === "proyecto") {
    return <ProjectPanel projectId={selection.id} onClose={close} />;
  }
  if (selection.kind === "equipo") {
    return <TeamPanel teamId={selection.id} onClose={close} />;
  }
  return <WorkerPanel workerId={selection.id} onClose={close} />;
}
