import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import PlusIcon from "../../shared/icons/actions/PlusIcon";
import Button from "../../shared/components/Button/Button";
import SectionHeader from "../layout/SectionHeader/SectionHeader";
import WorkerForm from "./WorkerForm/WorkerForm";
import TeamForm from "../organization/teams/TeamForm/TeamForm";
import type { TeamFormState } from "../organization/teams/TeamForm/useTeamForm";
import TeamMembersModal from "../organization/teams/TeamMembersModal";
import InvitationModal from "../organization/accounts/InvitationModal/InvitationModal";
import { useAuth } from "../../hooks/useAuth";
import { usePeople } from "./usePeople";
import TeamsList from "./TeamsList";
import WorkersList from "./WorkersList";

const emptyTeam: TeamFormState = { area: "", name: "", active: false };

interface TeamsPageProps {
  canManage?: boolean;
}

export default function TeamsPage({
  canManage: propCanManage,
}: TeamsPageProps) {
  const { isAdmin } = useAuth();
  const canManage = propCanManage ?? isAdmin;
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [invitingWorker, setInvitingWorker] = useState(false);
  const isTeams = pathname === "/equipos" || pathname === "/equipos/todos";
  const people = usePeople();
  const { setCreatingTeam } = people;

  useEffect(() => {
    if (searchParams.get("nuevo") !== "equipo") return;
    setCreatingTeam(true);
    const next = new URLSearchParams(searchParams);
    next.delete("nuevo");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, setCreatingTeam]);

  const handleOpenCreate = () => {
    if (isTeams) {
      setCreatingTeam(true);
    } else {
      setInvitingWorker(true);
    }
  };

  return (
    <main className="flex h-full min-w-0 flex-col overflow-hidden text-neutral-700 dark:text-neutral-100">
      <SectionHeader
        title={isTeams ? "Todos los equipos" : "Todos los trabajadores"}
        action={
          <Button
            type="button"
            disabled={!canManage}
            title={
              !canManage
                ? "Solo los administradores pueden realizar esta acción"
                : undefined
            }
            onClick={handleOpenCreate}
          >
            <PlusIcon className="size-4" />
            {isTeams ? "Nuevo equipo" : "Invitar trabajador"}
          </Button>
        }
      />

      {isTeams ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <TeamsList
            teams={people.visibleTeams}
            total={people.teams.length}
            areas={people.areas}
            filters={people.teamFilters}
            isLoading={people.isLoading}
            onFilters={people.setTeamFilters}
            actions={{
              canManage,
              onAddMember: people.setMemberTeam,
              onEdit: people.setEditingTeam,
            }}
          />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <WorkersList
            workers={people.visibleWorkers}
            total={people.workers.length}
            areas={people.areas}
            filters={people.workerFilters}
            isLoading={people.isLoading}
            onFilters={people.setWorkerFilters}
            actions={{
              canManage,
              onEdit: people.setEditingWorker,
            }}
          />
        </div>
      )}

      {people.editingWorker != null && (
        <WorkerForm
          key={people.editingWorker.id}
          worker={people.editingWorker}
          areas={people.areas}
          submitting={people.savingWorker}
          onClose={() => people.setEditingWorker(null)}
          onSubmit={people.saveWorker}
        />
      )}

      {(people.creatingTeam || people.editingTeam) && (
        <TeamForm
          key={people.editingTeam?.id ?? "nuevo"}
          title={people.editingTeam ? "Editar equipo" : "Nuevo equipo"}
          submitLabel={people.editingTeam ? "Guardar" : "Crear"}
          initialData={
            people.editingTeam
              ? {
                  area: String(people.editingTeam.area),
                  name: people.editingTeam.name,
                  active: people.editingTeam.active,
                }
              : emptyTeam
          }
          areas={people.areas}
          submitting={people.savingTeam}
          onClose={() => {
            people.setCreatingTeam(false);
            people.setEditingTeam(null);
          }}
          onSubmit={people.saveTeam}
        />
      )}

      {people.memberTeam != null && (
        <TeamMembersModal
          team={people.memberTeam}
          onClose={() => people.setMemberTeam(null)}
          onChanged={people.refreshTeams}
        />
      )}

      {invitingWorker && (
        <InvitationModal
          areas={people.areas}
          onClose={() => setInvitingWorker(false)}
          onUpdate={() => {
            void queryClient.invalidateQueries({ queryKey: ["workers"] });
            void queryClient.invalidateQueries({ queryKey: ["accounts"] });
          }}
        />
      )}
    </main>
  );
}
