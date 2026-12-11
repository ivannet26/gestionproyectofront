import { useState, useMemo } from "react";
import { useLocation } from "react-router";
import { appModules, dashboardPath } from "../../../routes";
import type { SessionUser } from "../../../core/interfaces/auth.interface";
import Sidebar from "../Sidebar/Sidebar";
import AppHeader from "../AppHeader/AppHeader";
import QuickTasks from "../../home/quick/QuickTasks";
import SectionNav from "../Sidebar/SectionNav/SectionNav";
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
  const [menuOpen, setMenuOpen] = useState(() =>
    pathname !== dashboardPath || window.matchMedia("(min-width: 48rem)").matches,
  );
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

  const isNavOpen = menuOpen && activeModule.subRoutes.length > 0;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-100 text-neutral-800 dark:bg-neutral-800/70 dark:text-neutral-100 max-md:flex-col pr-1 pb-1 ">
      <Sidebar
        modules={appModules}
        activePath={activeModule.path}
        user={user}
        onSectionSelect={(fromLogo) =>
          setMenuOpen(!fromLogo || window.matchMedia("(min-width: 48rem)").matches)
        }
        onLogout={onLogout}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <AppHeader onToggleNav={() => setMenuOpen((prev) => !prev)} />

        <div className="flex min-h-0 min-w-0 flex-1 max-md:pl-2">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950/70">
            {isMenuLoading ? (
              <GlobalLoading show />
            ) : (
<<<<<<< HEAD
              <>
                <QuickTasks key={user.id} userId={user.id} admin={user.role === "ADMINISTRADOR"} />
                <div className="flex min-h-0 min-w-0 flex-1">
                  {isNavOpen && (
                    <SectionNav
                      activeModule={activeModule}
                      pathname={pathname}
                      onNavigate={() => {
                        if (!window.matchMedia("(min-width: 48rem)").matches) setMenuOpen(false);
                      }}
                      canManage={canViewAdmin}
                    />
                  )}
=======
              <div className="flex min-h-0 min-w-0 flex-1">
                {isNavOpen && (
                  <SectionNav
                    activeModule={activeModule}
                    pathname={pathname}
                    canManage={canViewAdmin}
                  />
                )}
>>>>>>> produccion

                <main className="min-h-0 min-w-0 flex-1 overflow-hidden p-3 pb-1">
                  <AppRoutes canManage={canViewAdmin} />
                </main>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
