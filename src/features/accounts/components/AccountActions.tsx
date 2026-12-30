import SendIcon from "../../../shared/icons/actions/SendIcon";
import KeyIcon from "../../../shared/icons/KeyIcon";
import HourglassIcon from "../../../shared/icons/HourglassIcon";
import type { Account } from "../../../core/interfaces/auth.interface";

interface AccountActionsProps {
  account: Account;
  busy: boolean;
  resendingId?: number;
  unlockingId?: number;
  actions: {
    onResend: (id: number) => void;
    onUnlock: (id: number) => void;
  };
}

export default function AccountActions({
  account,
  busy,
  resendingId,
  unlockingId,
  actions,
}: AccountActionsProps) {
  const canResend = account.account_status === "pending_activation";
  const canUnlock = account.is_blocked;
  const isResending = resendingId === account.id;
  const isUnlocking = unlockingId === account.id;

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={busy || !canResend}
        aria-busy={isResending || undefined}
        aria-label="Reenviar invitación"
        onClick={() => actions.onResend(account.id)}
        className="rounded-lg p-1 text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-800"
      >
        {isResending ? (
          <HourglassIcon className="size-4" />
        ) : (
          <SendIcon className="size-4" />
        )}
      </button>
      <button
        type="button"
        disabled={busy || !canUnlock}
        aria-busy={isUnlocking || undefined}
        aria-label="Desbloquear acceso"
        onClick={() => actions.onUnlock(account.id)}
        className="rounded-lg p-1 text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-800"
      >
        {isUnlocking ? (
          <HourglassIcon className="size-4" />
        ) : (
          <KeyIcon className="size-4" />
        )}
      </button>
    </div>
  );
}
