import { lazy, Suspense, useState } from "react";
import { Link } from "react-router";
import type { SessionUser } from "../../../core/interfaces/auth.interface";
import InviteButton from "./InviteButton/InviteButton";
import SidebarCreateMenu from "./SidebarCreateMenu/SidebarCreateMenu";
import LogoutIcon from "../../../shared/icons/LogoutIcon";
import SettingsIcon from "../../../shared/icons/SettingsIcon";
import type { NavModule } from "../../../routes";
import gmLogoSmall from "../../../assets/gm-logo-small.png";

const SettingsModal = lazy(() => import("../../SettingsModal/SettingsModal"));
const ConfirmModal = lazy(
  () => import("../../../shared/components/ConfirmModal/ConfirmModal"),
);

interface SidebarProps {
  modules: NavModule[];
  activePath: string;
  user: SessionUser | null;
  onSectionSelect: (fromLogo?: boolean) => void;
  onLogout: () => void;
}

export default function Sidebar({
  modules,
  activePath,
  user,
  onSectionSelect,
  onLogout,
}: SidebarProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const canManage = user?.permissions.manage_accounts ?? false;

  return (
    <aside className="flex w-13 shrink-0 flex-col items-center gap-1.5 py-1.5 max-md:w-full max-md:flex-row max-md:justify-between">
      <Link
        to={user?.role === "ADMINISTRADOR" ? "/organizacion/cuentas" : "/"}
        aria-label="Inicio de GM"
        onClick={() => onSectionSelect(true)}
        className="flex shrink-0 items-center justify-center rounded-xl bg-neutral-200 p-1 dark:bg-neutral-800 mb-1"
      >
        <span className="btn-primary flex size-6.5 items-center justify-center rounded-lg">
          <span
            className="size-4.5 shrink-0 bg-neutral-50"
            style={{
              mask: `url(${gmLogoSmall}) no-repeat center / contain`,
              WebkitMask: `url(${gmLogoSmall}) no-repeat center / contain`,
            }}
          />
        </span>
      </Link>

      <SidebarCreateMenu canManage={canManage} />

      <nav className="flex w-full min-h-0 flex-1 flex-col items-center gap-1 overflow-x-hidden overflow-y-auto max-md:flex-row max-md:justify-center">
        {modules.map(({ Icon, label, path, requiresAdmin }) => {
          const active = activePath === path;
          const disabled = !!requiresAdmin && !canManage;
          const cls = `sidebar-item ${
            active
              ? "border-neutral-200 bg-white text-neutral-800 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
              : ""
          }`;

          return disabled ? (
            <span
              key={path}
              title={label}
              className={`${cls} cursor-not-allowed`}
            >
              <Icon className="size-4.5 shrink-0" />
            </span>
          ) : (
            <Link
              key={path}
              to={path}
              aria-label={label}
              title={label}
              onClick={() => onSectionSelect()}
              className={cls}
            >
              <Icon className="size-4.5 shrink-0" />
            </Link>
          );
        })}
      </nav>

      <InviteButton canManage={canManage} />

      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        aria-label="Ajustes"
        title="Ajustes"
        className="sidebar-item"
      >
        <SettingsIcon className="size-4.5 shrink-0" />
      </button>

      <button
        type="button"
        onClick={() => setLogoutOpen(true)}
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
        className="sidebar-item"
      >
        <LogoutIcon className="size-4.5 shrink-0" />
      </button>

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal onClose={() => setSettingsOpen(false)} />
        </Suspense>
      )}

      {logoutOpen && (
        <ConfirmModal
          title="Cerrar sesión"
          message="¿Estás seguro de que quieres cerrar sesión?"
          confirmLabel="Cerrar sesión"
          cancelLabel="Cancelar"
          onClose={() => setLogoutOpen(false)}
          onConfirm={() => {
            setLogoutOpen(false);
            onLogout();
          }}
        />
      )}
    </aside>
  );
}
