import HomeNav from "./HomeNav/HomeNav";
import TeamsNav from "./TeamsNav/TeamsNav";
import OrganizationNav from "./OrganizationNav/OrganizationNav";
import NavLinks from "./NavLinks/NavLinks";
import { useSectionNav } from "./useSectionNav";
import type { NavModule } from "../../../routes";

interface SectionNavProps {
  activeModule: NavModule;
  pathname: string;
}

export default function SectionNav({
  activeModule,
  pathname,
}: SectionNavProps) {
  const { items, isHome, isTeams, isOrganization } =
    useSectionNav(activeModule);

  return (
    <aside className="flex h-full min-h-0 w-64 shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex h-12 shrink-0 items-center px-4">
        <h2 className="m-0 text-base font-medium text-neutral-800 dark:text-neutral-100">
          {activeModule.label}
        </h2>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {isHome && <HomeNav items={items} pathname={pathname} />}
        {isTeams && <TeamsNav items={items} pathname={pathname} />}
        {isOrganization && (
          <OrganizationNav items={items} pathname={pathname} />
        )}
        {!isHome && !isTeams && !isOrganization && (
          <NavLinks items={items} pathname={pathname} />
        )}
      </nav>
    </aside>
  );
}
