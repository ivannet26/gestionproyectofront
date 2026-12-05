import { useState, useMemo } from "react";
import { useLocation } from "react-router";
import { appModules } from "../../../routes";
import type { SessionUser } from "../../../core/interfaces/auth.interface";
import Sidebar from "../Sidebar/Sidebar";
import AppHeader from "../AppHeader/AppHeader";
import SectionNav from "../Sidebar/SectionNav/SectionNav";
import SidebarHighlights from "../Sidebar/Highlights/SidebarHighlights";
import QuickTasks from "../../home/quick/QuickTasks";
import { useProjectsByArea } from "../Sidebar/ProjectsByArea/useProjectsByArea";
import { useMyTeams } from "../../teams/useMyTeams";
import AppRoutes from "./AppRoutes";
import { GlobalLoading } from "../../../shared/states/GlobalLoading/GlobalLoading";

interface AppShellProps {
  user: SessionUser | null;
  onLogout: () => void;
}

export default function AppShell({ user, onLogout }: AppShellProps) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(true);
  const canViewAdmin = user?.permissions.manage_accounts ?? false;
  const { isLoading: projectsLoading } = useProjectsByArea();
  const { isLoading: teamsLoading } = useMyTeams();
  const isMenuLoading = !user || projectsLoading || teamsLoading;

  const activeModule = useMemo(() => {
    const matched = appModules.filter((module) =>
      module.subRoutes.some((sub) => {
        const normalizedPath = sub.path.replace(/^\//, "");
        const normalizedPathname = pathname.replace(/^\//, "");
        return normalizedPath === normalizedPathname;
      }),
    );
    if (matched.length === 0) return appModules[0];
    if (matched.length === 1) return matched[0];
    return matched.find((m) => m.path !== "/") || matched[0];
  }, [pathname]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-white p-2 text-neutral-900 dark:bg-neutral-950/50 dark:text-neutral-100 gap-2">
      <AppHeader user={user} onLogout={onLogout} />

      <div className="flex min-h-0 min-w-0 flex-1 gap-2 max-md:flex-col">
        <Sidebar
          modules={appModules}
          activePath={activeModule.path}
          user={user}
          onSectionSelect={() => setMenuOpen(true)}
          isNavOpen={menuOpen && activeModule.subRoutes.length > 0}
          onToggleNav={() => setMenuOpen((prev) => !prev)}
        />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800">
        {isMenuLoading ? (
          <GlobalLoading show />
        ) : (
          <>
            <QuickTasks key={user.id} userId={user.id} admin={user.role === "ADMINISTRADOR"} />
            <div className="flex min-h-0 min-w-0 flex-1">
              {menuOpen && activeModule.subRoutes.length > 0 && (
                <SectionNav
                  activeModule={activeModule}
                  pathname={pathname}
                  canManage={canViewAdmin}
                  onClose={() => setMenuOpen(false)}
                />
              )}

              <main className="min-h-0 min-w-0 flex-1 overflow-hidden p-4 pb-1">
                <AppRoutes canManage={canViewAdmin} />
              </main>
            </div>

            <SidebarHighlights />
          </>
        )}
        </div>
      </div>
    </div>
  );
}
