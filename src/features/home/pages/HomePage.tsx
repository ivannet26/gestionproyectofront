import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import EmptyState from "../../../shared/states/EmptyState/EmptyState";
import ProjectsIcon from "../../../shared/icons/ProjectsIcon";
import { useProject } from "../hooks/useProject";
import { useProjects } from "../hooks/useProjects";
import { useRememberProject } from "../hooks/useRememberProject";
import ProjectHeader from "../components/ProjectHeader";
import ShareProjectModal from "../components/ShareProjectModal/ShareProjectModal";
import ProjectTaskWorkspace from "../components/ProjectTaskWorkspace";
import ListView from "../views/List/ListView";
import TaskTableSkeleton from "../views/List/components/TaskTableSkeleton";
import BoardView from "../views/Board/BoardView";
import OverviewView from "../views/Overview/OverviewView";
import OverviewSkeleton from "../views/Overview/components/OverviewSkeleton";
import GanttView from "../views/TaskGantt/GanttView";
import { useDetailPanel } from "../../layout/DetailPanel/useDetailPanel";

export default function HomePage() {
  const { projectId } = useParams();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [sharing, setSharing] = useState(false);
  const { open } = useDetailPanel();
  const { projects } = useProjects();
  const {
    project,
    isLoading,
    setProject,
    toggleFavorite,
    addParticipants,
    favoritePending,
  } = useProject(Number(projectId));
  useRememberProject(project?.id);
  const headerProject =
    project ?? projects.find((p) => p.id === Number(projectId)) ?? null;

  const params = new URLSearchParams(search);
  const viewKey = params.get("vista") ?? "lista";
  const taskParam = Number(params.get("tarea"));
  const initialTaskId =
    Number.isSafeInteger(taskParam) && taskParam > 0 ? taskParam : undefined;
  const initialCreate = params.get("crear") === "tarea" ? 1 : undefined;
  const handleCreate = useCallback(() => {
    const next = new URLSearchParams(search);
    next.delete("crear");
    navigate({ pathname, search: next.toString() }, { replace: true });
  }, [navigate, pathname, search]);

  useEffect(() => {
    if (initialTaskId === undefined || project?.id !== Number(projectId))
      return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const next = new URLSearchParams(search);
      next.delete("tarea");
      navigate({ pathname, search: next.toString() }, { replace: true });
    });
    return () => {
      active = false;
    };
  }, [initialTaskId, navigate, pathname, search, project?.id, projectId]);

  if (!isLoading && !project) {
    return (
      <main
        id="main-content"
        className="flex min-h-full flex-1 items-center justify-center p-6 text-sm text-neutral-500 dark:text-neutral-400"
      >
        <div className="flex max-w-md flex-col items-center text-center">
          <EmptyState
            icon={ProjectsIcon}
            title="Proyecto no disponible"
            description="No tienes acceso a este proyecto o aún no formas parte de él. Puedes revisar las ofertas en Publicaciones o solicitar acceso a un administrador."
            actions={
              <Link
                to="/publicaciones"
                className="inline-flex items-center rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-100 hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-800 dark:hover:bg-neutral-200"
              >
                Ver publicaciones
              </Link>
            }
          />
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="flex h-full min-h-0 flex-1 flex-col text-neutral-700 dark:text-neutral-100">
        {headerProject && (
          <ProjectHeader
            project={headerProject}
            viewKey={viewKey}
            onToggleFavorite={toggleFavorite}
            pending
          />
        )}
        <div className="min-h-0 flex-1 overflow-hidden p-3">
          {viewKey === "overview" ? (
            <OverviewSkeleton />
          ) : (
            <TaskTableSkeleton />
          )}
        </div>
      </main>
    );
  }

  return (
    <ProjectTaskWorkspace key={project.id} projectId={project.id}>
      <main className="flex h-full min-h-0 flex-1 flex-col text-neutral-700 dark:text-neutral-100">
        <ProjectHeader
          project={project}
          viewKey={viewKey}
          onToggleFavorite={toggleFavorite}
          onShare={() => setSharing(true)}
          onOpenPanel={() => open("proyecto", project.id)}
          pending={favoritePending}
        />

        <div className={`flex min-h-0 min-w-0 flex-1 flex-col px-3 ${viewKey === "gantt" ? "pb-2" : "py-2"}`}>
          {viewKey === "tablero" && (
            <BoardView project={project} onProjectChange={setProject} />
          )}
          {viewKey === "overview" && <OverviewView project={project} />}
          {viewKey === "gantt" && (
            <GanttView project={project} onProjectChange={setProject} />
          )}
          {viewKey !== "tablero" &&
            viewKey !== "overview" &&
            viewKey !== "gantt" && (
              <ListView
                project={project}
                onProjectChange={setProject}
                initialTaskId={initialTaskId}
                initialCreate={initialCreate}
                onCreateHandled={handleCreate}
              />
            )}
        </div>

        {sharing && (
          <ShareProjectModal
            project={project}
            onClose={() => setSharing(false)}
            onAddParticipants={addParticipants}
          />
        )}
      </main>
    </ProjectTaskWorkspace>
  );
}
