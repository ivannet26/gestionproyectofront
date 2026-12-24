import { useEffect, useMemo, useState } from "react";
import { matchPath, useLocation } from "react-router";
import { appModules } from "../../../routes";
import type { SessionUser } from "../../../core/interfaces/auth.interface";
import Sidebar from "../Sidebar/Sidebar";
import QuickTasks from "../../home/quick/QuickTasks";
import SectionNav from "../Sidebar/SectionNav/SectionNav";
import { useProjectsByArea } from "../Sidebar/ProjectsByArea/useProjectsByArea";
import { useMyTeams } from "../../teams/useMyTeams";
import AppRoutes from "./AppRoutes";
import { GlobalLoading } from "../../../shared/states/GlobalLoading/GlobalLoading";
import DetailPanelHost from "../DetailPanel/DetailPanelHost";

interface AppShellProps {
  user: SessionUser | null;
  onLogout: () => void;
}

export default function AppShell({ user, onLogout }: AppShellProps) {
  const { pathname } = useLocation();
  const [showNav, setShowNav] = useState(
    () => window.matchMedia("(min-width: 1100px)").matches,
  );
  const canViewAdmin = user?.permissions.manage_accounts ?? false;
  const { isLoading: projectsLoading } = useProjectsByArea();
  const { isLoading: teamsLoading } = useMyTeams();
  const isMenuLoading = !user || projectsLoading || teamsLoading;

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1100px)");
    const sync = () => setShowNav(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const activeModule = useMemo(() => {
    const matched = appModules.filter((module) =>
      module.subRoutes.some((sub) =>
        Boolean(
          matchPath({ path: sub.path.split("?")[0], end: true }, pathname),
        ),
      ),
    );
    if (matched.length === 0) return appModules[0];
    if (matched.length === 1) return matched[0];
    return matched.find((m) => m.path !== "/") || matched[0];
  }, [pathname]);

  const isNavOpen = showNav && activeModule.subRoutes.length > 0;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 max-md:flex-col pt-1">
      <Sidebar
        modules={appModules}
        activePath={activeModule.path}
        user={user}
        onLogout={onLogout}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex min-h-0 min-w-0 flex-1 max-md:pl-2">
          <div
            className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-tl-2xl border border-neutral-200 
          bg-white dark:border-neutral-800 dark:bg-neutral-950 mt-1.5"
          >
            {isMenuLoading ? (
              <GlobalLoading show />
            ) : (
              <>
                <QuickTasks key={user.id} userId={user.id} />
                <div className="flex min-h-0 min-w-0 flex-1">
                  {isNavOpen && (
                    <SectionNav
                      activeModule={activeModule}
                      pathname={pathname}
                    />
                  )}

                  <main className="min-h-0 min-w-0 flex-1 overflow-hidden">
                    <AppRoutes canManage={canViewAdmin} />
                  </main>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <DetailPanelHost />
    </div>
  );
}
