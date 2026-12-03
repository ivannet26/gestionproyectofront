import { Link } from "react-router";
import type { SessionUser } from "../../../core/interfaces/auth.interface";
import ProfileMenu from "../../profile/ProfileMenu/ProfileMenu";
import InviteButton from "./InviteButton/InviteButton";
import ChevronIcon from "../../../shared/icons/nav/ChevronIcon";
import type { NavModule } from "../../../routes";
import gmLogoSmall from "../../../assets/gm-logo-small.png";

interface SidebarProps {
  modules: NavModule[];
  activePath: string;
  user: SessionUser | null;
  onLogout: () => void;
  onSectionSelect: () => void;
  isNavOpen?: boolean;
  onToggleNav?: () => void;
}

export default function Sidebar({
  modules,
  activePath,
  user,
  onLogout,
  onSectionSelect,
  isNavOpen = true,
  onToggleNav,
}: SidebarProps) {
  const canManage = user?.permissions.manage_accounts ?? false;

  return (
    <aside className="sidebar-solid flex w-14 shrink-0 flex-col items-center gap-2 rounded-lg py-3 max-md:w-full max-md:flex-row max-md:justify-between">
      {isNavOpen ? (
        <Link
          to="/"
          onClick={onSectionSelect}
          className="flex size-8 shrink-0 items-center justify-center rounded-md bg-white border-b border-neutral-200 dark:border-neutral-700"
        >
          <span
            className="size-5.5 shrink-0 bg-(--accent-sidebar)"
            style={{
              mask: `url(${gmLogoSmall}) no-repeat center / contain`,
              WebkitMask: `url(${gmLogoSmall}) no-repeat center / contain`,
            }}
          />
        </Link>
      ) : (
        <button
          type="button"
          onClick={onToggleNav}
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-white hover:bg-white/10"
        >
          <ChevronIcon className="size-5 shrink-0 -rotate-90" />
        </button>
      )}

      <nav className="flex w-full min-h-0 flex-1 flex-col items-center gap-1 overflow-x-hidden overflow-y-auto max-md:flex-row max-md:justify-center">
        {modules.map(({ Icon, path, label, requiresAdmin }) => {
          const active = activePath === path;
          const disabled = !!requiresAdmin && !canManage;

          const content = (
            <>
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-md ${
                  active ? "bg-white/15" : "group-hover:bg-white/10"
                }`}
              >
                <Icon className="size-5 shrink-0" fill={active} />
              </span>
              <span className={active ? "font-medium" : ""}>{label}</span>
            </>
          );

          return disabled ? (
            <span key={path} className="sidebar-item cursor-not-allowed">
              {content}
            </span>
          ) : (
            <Link
              key={path}
              to={path}
              onClick={onSectionSelect}
              className="sidebar-item group"
            >
              {content}
            </Link>
          );
        })}

        <InviteButton canManage={canManage} />
      </nav>

      <div className="mt-auto flex w-full justify-center max-md:ml-auto max-md:mt-0 max-md:w-auto">
        {user ? (
          <ProfileMenu user={user} onLogout={onLogout} isCollapsed />
        ) : (
          <div className="size-8 rounded-full btn-primary opacity-50" />
        )}
      </div>
    </aside>
  );
}
