import type { SessionUser } from "../../../core/interfaces/auth.interface";
import ProfileMenu from "../../profile/ProfileMenu/ProfileMenu";

interface AppHeaderProps {
  user: SessionUser | null;
  onLogout: () => void;
}

export default function AppHeader({ user, onLogout }: AppHeaderProps) {
  return (
    <header className="flex shrink-0 items-center justify-end px-1">
      {user ? (
        <ProfileMenu user={user} onLogout={onLogout} />
      ) : (
        <div
          className="size-6 rounded-full bg-neutral-200 dark:bg-neutral-800"
          aria-busy="true"
        />
      )}
    </header>
  );
}
