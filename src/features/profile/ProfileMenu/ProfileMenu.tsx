import { lazy, Suspense, useState } from "react";
import LogoutIcon from "../../../shared/icons/LogoutIcon";
import SettingsIcon from "../../../shared/icons/SettingsIcon";
import Avatar from "../../../shared/components/Avatar/Avatar";
import type { SessionUser } from "../../../core/interfaces/auth.interface";
import { roleLabel } from "../../auth/roles";

const SettingsModal = lazy(() => import("../../SettingsModal/SettingsModal"));

interface ProfileMenuProps {
  user: SessionUser;
  onLogout: () => void;
}

function ProfileMenu({ user, onLogout }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const item =
    "w-full flex items-center gap-2 px-3 py-2 text-xs text-neutral-700 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md cursor-pointer text-left";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir menú de perfil"
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-md px-1.5 py-0.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
      >
        <Avatar
          name={user.name}
          size="sm"
          className="rounded-full"
          aria-hidden="true"
        />
        <span className="max-sm:hidden text-xs font-medium text-neutral-700 dark:text-neutral-200">
          {user.name}
        </span>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute top-full right-0 z-50 mt-1.5 w-56 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-2"
          >
            <div className="px-3 py-1.5 mb-1 border-b border-neutral-200 dark:border-neutral-800">
              <p className="truncate text-xs font-medium text-neutral-800 dark:text-neutral-100">
                {user.name}
              </p>
              <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                {roleLabel(user.role)}
              </p>
            </div>
            <button
              onClick={() => {
                setOpen(false);
                setSettingsOpen(true);
              }}
              className={item}
            >
              <SettingsIcon className="size-4 flex-none" aria-hidden="true" />
              Configuración
            </button>
            <button
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className={item}
            >
              <LogoutIcon className="size-4 flex-none" aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        </>
      )}
      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal onClose={() => setSettingsOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}

export default ProfileMenu;
