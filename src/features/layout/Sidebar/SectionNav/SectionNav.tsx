import HomeNav from "./HomeNav/HomeNav";
import TeamsNav from "./TeamsNav/TeamsNav";
import OrganizationNav from "./OrganizationNav/OrganizationNav";
import NavLinks from "./NavLinks/NavLinks";
import SectionNavSkeleton from "./SectionNavSkeleton";
import { useProjectsByArea } from "../ProjectsByArea/useProjectsByArea";
import { useFavoritesNav } from "../../../home/quick/useFavoritesNav";
import { useMyTeams } from "../../../teams/useMyTeams";
import { useSectionNav } from "./useSectionNav";
import type { NavModule } from "../../../../routes";

interface SectionNavProps {
  activeModule: NavModule;
  pathname: string;
  canManage: boolean;
  onNavigate: () => void;
}

export default function SectionNav({
  activeModule,
  pathname,
  canManage,
  onNavigate,
}: SectionNavProps) {
  const { items, isHome, isTeams, isOrganization } =
    useSectionNav(activeModule);
  const { isLoading: projectsLoading } = useProjectsByArea();
  const { isLoading: favoritesLoading } = useFavoritesNav();
  const { isLoading: teamsLoading } = useMyTeams();

  const isLoading =
    (isHome && (projectsLoading || favoritesLoading)) ||
    (isTeams && teamsLoading);

  return (
    <aside className="flex h-full min-h-0 w-full shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 md:w-64 p-0.5">
      <header className="flex items-center px-3 py-2">
        <h2 className="m-0 text-base font-medium text-neutral-700 dark:text-neutral-100">
          {activeModule.label}
        </h2>
      </header>

<<<<<<< HEAD
      <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-2" onClick={event => {
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.target instanceof Element &&
            event.target.closest("a[href]")) onNavigate();
      }}>
        {isHome && (
          <HomeNav items={items} pathname={pathname} canManage={canManage} />
        )}
        {isTeams && (
          <TeamsNav items={items} pathname={pathname} canManage={canManage} />
        )}
        {isOrganization && (
          <OrganizationNav items={items} pathname={pathname} />
        )}
        {!isHome && !isTeams && !isOrganization && (
          <NavLinks items={items} pathname={pathname} />
=======
      <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {isLoading ? (
          <SectionNavSkeleton />
        ) : (
          <>
            {isHome && (
              <HomeNav
                items={items}
                pathname={pathname}
                canManage={canManage}
              />
            )}
            {isTeams && (
              <TeamsNav
                items={items}
                pathname={pathname}
                canManage={canManage}
              />
            )}
            {isOrganization && (
              <OrganizationNav items={items} pathname={pathname} />
            )}
            {!isHome && !isTeams && !isOrganization && (
              <NavLinks items={items} pathname={pathname} />
            )}
          </>
>>>>>>> produccion
        )}
      </nav>
    </aside>
  );
}
