import { useState } from "react";
import { Link, useParams } from "react-router";
import NotAvailable from "../layout/NotAvailable/NotAvailable";
import SectionHeader from "../layout/SectionHeader/SectionHeader";
import Button from "../../shared/components/Button/Button";
import PlusIcon from "../../shared/icons/actions/PlusIcon";
import BuildingIcon from "../../shared/icons/BuildingIcon";
import UserIcon from "../../shared/icons/user/UserIcon";
import ChevronDownIcon from "../../shared/icons/nav/ChevronIcon";
import Avatar from "../../shared/components/Avatar/Avatar";
import TeamMembersModal from "../organization/teams/TeamMembersModal";
import { useTeamDetail } from "../organization/teams/useTeamDetail";
import { useAuth } from "../../hooks/useAuth";
import TeamMembersPanel from "./TeamMembersPanel";
import TeamDetailSkeleton from "./TeamDetailSkeleton";

interface TeamDetailPageProps {
  canManage?: boolean;
}

export default function TeamDetailPage({
  canManage: propCanManage,
}: TeamDetailPageProps) {
  const { isAdmin } = useAuth();
  const canManage = propCanManage ?? isAdmin;
  const { teamId } = useParams();
  const [adding, setAdding] = useState(false);
  const { team, members, removing, refetch, removeMember, isLoading } =
    useTeamDetail(Number(teamId));

  if (isLoading) return <TeamDetailSkeleton />;
  if (team == null) return <NotAvailable />;

  return (
    <main
      id="main-content"
      className="flex h-full min-w-0 flex-col overflow-hidden text-neutral-700 dark:text-neutral-100"
    >
      <SectionHeader
        title={
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              to="/equipos"
              aria-label="Volver a equipos"
              title="Volver a equipos"
              className="cursor-pointer rounded-lg p-1 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <ChevronDownIcon className="size-4 rotate-90" />
            </Link>
            <Avatar name={team.name} size="lg" className="rounded-lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="m-0 truncate text-sm text-neutral-700 dark:text-neutral-100">
                  {team.name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs  ${
                    team.active
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-neutral-500 dark:text-neutral-400"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      team.active ? "bg-emerald-500" : "bg-neutral-400"
                    }`}
                  />
                  {team.active ? "Activo" : "Inactivo"}
                </span>
              </div>
              <p className="m-0 mt-0.5 flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-200">
                <BuildingIcon className="size-3.5 shrink-0" fill={false} />
                {team.area_name}
                <span aria-hidden="true">·</span>
                <UserIcon className="size-3.5 shrink-0" fill={false} />
                {members.length}{" "}
                {members.length === 1 ? "integrante" : "integrantes"}
              </p>
            </div>
          </div>
        }
        action={
          <span
            title={canManage ? undefined : "Solo administradores"}
            className="inline-flex"
          >
            <Button
              type="button"
              disabled={!canManage}
              onClick={() => setAdding(true)}
            >
              <PlusIcon className="size-4" />
              Añadir integrante
            </Button>
          </span>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <TeamMembersPanel
          members={members}
          canManage={canManage}
          busy={removing}
          onRemove={(memberId) => void removeMember(memberId)}
        />
      </div>

      {adding && (
        <TeamMembersModal
          team={team}
          onClose={() => setAdding(false)}
          onChanged={() => void refetch()}
        />
      )}
    </main>
  );
}
