import type { CSSProperties } from "react";
import HomeNav from "./HomeNav/HomeNav";
import TeamsNav from "./TeamsNav/TeamsNav";
import OrganizationNav from "./OrganizationNav/OrganizationNav";
import NavLinks from "./NavLinks/NavLinks";
import { useSectionNav } from "./useSectionNav";
import { useSectionNavWidth } from "./useSectionNavWidth";
import type { NavModule } from "../../../../routes";

interface SectionNavProps {
  activeModule: NavModule;
  pathname: string;
  onNavigate: () => void;
}

export default function SectionNav({
  activeModule,
  pathname,
  onNavigate,
}: SectionNavProps) {
  const { items, isHome, isTeams, isOrganization } =
    useSectionNav(activeModule);
  const { width, start, move, stop } = useSectionNavWidth();
  const style = { "--section-nav-width": `${width}px` } as CSSProperties;

  return (
    <aside
      style={style}
      className="relative flex h-full min-h-0 w-full shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 p-0.5 dark:border-neutral-800 dark:bg-neutral-900 md:w-(--section-nav-width)"
    >
      <div
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        className="absolute inset-y-0 -right-1 z-1 hidden w-1 border-l-2 border-transparent cursor-col-resize touch-none select-none hover:border-(--accent-btn-hover) md:block"
      />

      <header className="flex items-center px-3 py-2">
        <h2 className="m-0 text-base font-medium text-neutral-700 dark:text-neutral-100">
          {activeModule.label}
        </h2>
      </header>

      <nav
        className="min-h-0 flex-1 overflow-y-auto px-2 pb-2"
        onClick={(event) => {
          if (
            !event.ctrlKey &&
            !event.metaKey &&
            !event.shiftKey &&
            event.target instanceof Element &&
            event.target.closest("a[href]")
          )
            onNavigate();
        }}
      >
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
