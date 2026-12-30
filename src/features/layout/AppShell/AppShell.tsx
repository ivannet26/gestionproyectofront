import { useEffect, useMemo, useState } from "react";
import { matchPath, useLocation } from "react-router";
import { appModules } from "../../../routes";
import type { SessionUser } from "../../../core/interfaces/auth.interface";
import Sidebar from "../Sidebar/Sidebar";
import QuickTasks from "../../home/quick/QuickTasks";
import SectionNav from "../SectionNav/SectionNav";
import { useProjectsByArea } from "../Sidebar/ProjectsByArea/useProjectsByArea";
import { useMyTeams } from "../../teams/useMyTeams";
import AppRoutes from "./AppRoutes";
import AppHeader from "../AppHeader/AppHeader";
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

  const isManual = pathname === "/manual";
  const activeModule = useMemo(() => {
    if (isManual) return null;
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
  }, [pathname, isManual]);

  const isNavOpen =
    !isManual && showNav && !!activeModule && activeModule.subRoutes.length > 0;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 max-md:flex-col pb-1 pr-1">
      <Sidebar
        modules={appModules}
        activePath={activeModule?.path ?? ""}
        user={user}
        onLogout={onLogout}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <AppHeader isLoading={isMenuLoading} />

        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950 max-md:mx-2 max-md:rounded-tr-2xl max-md:border-r">
          {isMenuLoading ? (
            <GlobalLoading show />
          ) : (
            <>
              <QuickTasks key={user.id} userId={user.id} />
              {isNavOpen && activeModule && (
                <SectionNav activeModule={activeModule} pathname={pathname} />
              )}

              <main className="min-h-0 min-w-0 flex-1 overflow-hidden">
                <AppRoutes canManage={canViewAdmin} />
              </main>
            </>
          )}
        </div>
      </div>
      <DetailPanelHost />
    </div>
  );
}
