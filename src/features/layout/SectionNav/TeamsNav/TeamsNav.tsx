import NavLinks from "../NavLinks/NavLinks";
import NavGroup from "../NavGroup/NavGroup";
import MyTeams from "../../Sidebar/MyTeams/MyTeams";
import type { SubRoute } from "../../../../routes";

interface TeamsNavProps {
  items: SubRoute[];
  pathname: string;
}

export default function TeamsNav({ items, pathname }: TeamsNavProps) {
  const teamIdMatch = pathname.match(/^\/equipos\/(\d+)/);
  const activeTeamId = teamIdMatch ? Number(teamIdMatch[1]) : undefined;

  return (
    <>
      <NavLinks items={items} pathname={pathname} />

      <NavGroup title="Mis equipos">
        <MyTeams activeTeamId={activeTeamId} />
      </NavGroup>
    </>
  );
}
