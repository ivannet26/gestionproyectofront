import { useState } from "react";
import PlusIcon from "../../../shared/icons/actions/PlusIcon";
import Button from "../../../shared/components/Button/Button";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import InvitationModal from "../components/InvitationModal/InvitationModal";
import AccountsFilterBar from "../components/AccountsFilterBar";
import AccountsTable from "../components/AccountsTable";
import { useAccounts } from "../hooks/useAccounts";
import { useAccountsFilters } from "../hooks/useAccountsFilters";

export default function AccountsPage() {
  const [inviting, setInviting] = useState(false);
  const filters = useAccountsFilters();
  const {
    accounts,
    busy,
    resendingId,
    unlockingId,
    resendInvitation,
    unlockAccount,
    reload,
    isLoading,
  } = useAccounts({
    search: filters.appliedSearch,
    status: filters.appliedStatus,
  });

  return (
    <main className="flex h-full min-w-0 flex-col overflow-hidden text-neutral-700 dark:text-neutral-100">
      <SectionHeader
        title="Cuentas y accesos"
        action={
          <Button type="button" onClick={() => setInviting(true)}>
            <PlusIcon className="size-4" /> Registrar e invitar
          </Button>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-none p-3">
        <AccountsFilterBar
          count={accounts.length}
          search={filters.searchInput}
          status={filters.statusInput}
          hasFilters={filters.hasFilters}
          actions={{
            onSearchChange: filters.setSearchInput,
            onStatusChange: filters.setStatusInput,
            onSubmit: filters.applyFilters,
            onClear: filters.clearFilters,
          }}
        />

        <AccountsTable
          accounts={accounts}
          isLoading={isLoading}
          hasFilters={filters.hasFilters}
          actionState={{
            busy,
            resendingId,
            unlockingId,
            onResend: resendInvitation,
            onUnlock: unlockAccount,
          }}
        />
      </div>

      {inviting && (
        <InvitationModal
          onClose={() => setInviting(false)}
          onUpdate={reload}
        />
      )}
    </main>
  );
}

