import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import InvitationModal from "../accounts/InvitationModal/InvitationModal";
import { useAccounts } from "../accounts/useAccounts";
import PlusIcon from "../../../shared/icons/actions/PlusIcon";
import SearchIcon from "../../../shared/icons/actions/SearchIcon";
import UserIcon from "../../../shared/icons/user/UserIcon";
import AtIcon from "../../../shared/icons/AtIcon";
import StackIcon from "../../../shared/icons/StackIcon";
import AdminIcon from "../../../shared/icons/user/AdminIcon";
import ActivityIcon from "../../../shared/icons/ActivityIcon";
import DotsIcon from "../../../shared/icons/actions/DotsIcon";
import SendIcon from "../../../shared/icons/actions/SendIcon";
import KeyIcon from "../../../shared/icons/KeyIcon";
import HourglassIcon from "../../../shared/icons/HourglassIcon";
import Button from "../../../shared/components/Button/Button";
import Avatar from "../../../shared/components/Avatar/Avatar";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import Table, {
  type TableColumn,
} from "../../../shared/components/Table/Table";
import Input from "../../../shared/components/Input/Input";
import Select from "../../../shared/components/Select/Select";
import { roleLabel } from "../../auth/roles";
import type {
  Account,
  AccountStatus,
} from "../../../core/interfaces/auth.interface";

function accountStatusDisplay(account: Account): {
  text: string;
  className: string;
} {
  if (account.active)
    return {
      text: "Activo",
      className: "text-emerald-500",
    };
  if (account.delivery_status === "failed")
    return {
      text: "Rechazado",
      className: "text-red-600 dark:text-red-400",
    };
  return {
    text: "Pendiente",
    className: "text-amber-500",
  };
}

export default function AccountsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusInput, setStatusInput] = useState("");
  const [appliedStatus, setAppliedStatus] = useState<AccountStatus | undefined>(
    undefined,
  );
  const {
    accounts,
    areas,
    busy,
    resendingId,
    unlockingId,
    resendInvitation,
    unlockAccount,
    reload,
    isLoading,
  } = useAccounts({
    search: appliedSearch || undefined,
    status: appliedStatus,
  });
  const [inviting, setInviting] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const hasFilters = appliedSearch !== "" || appliedStatus !== undefined;

  useEffect(() => {
    if (searchParams.get("nuevo") !== "invitar") return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setInviting(true);
      const next = new URLSearchParams(searchParams);
      next.delete("nuevo");
      setSearchParams(next, { replace: true });
    });
    return () => {
      active = false;
    };
  }, [searchParams, setSearchParams]);

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
    setAppliedStatus(
      statusInput === "" ? undefined : (statusInput as AccountStatus),
    );
  };

  const clearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusInput("");
    setAppliedStatus(undefined);
  };

  const columns: TableColumn<Account>[] = [
    {
      key: "name",
      header: "Cuenta",
      icon: UserIcon,
      headerClassName: "w-56",
      cellClassName: "w-56",
      render: (account) => (
        <div className="flex items-center gap-2 min-w-0">
          <Avatar name={account.name} size="sm" className="rounded-full" />
          <span className="truncate">{account.name}</span>
        </div>
      ),
    },
    {
      key: "email",
      header: "Correo",
      icon: AtIcon,
      headerClassName: "w-60",
      cellClassName: "w-60",
      render: (account) => (
        <span className="flex items-center min-w-0 line-clamp-1">
          {account.email}
        </span>
      ),
    },
    {
      key: "areas",
      header: "Áreas",
      icon: StackIcon,
      headerClassName: "w-44",
      cellClassName: "w-44",
      render: (account) => (
        <span className="flex items-center min-w-0 line-clamp-1">
          {account.all_areas
            ? "Todas las áreas activas"
            : account.areas
                .map((area: { id: number; name: string }) => area.name)
                .join(", ") || "Sin áreas activas"}
        </span>
      ),
    },
    {
      key: "role",
      header: "Rol",
      icon: AdminIcon,
      headerClassName: "w-32",
      cellClassName: "w-32",
      render: (account) => (
        <span className="flex items-center min-w-0 line-clamp-1">
          {roleLabel(account.role)}
        </span>
      ),
    },
    {
      key: "active",
      header: "Estado",
      icon: ActivityIcon,
      headerClassName: "w-28",
      cellClassName: "w-28",
      render: (account) => {
        const status = accountStatusDisplay(account);
        return (
          <span className={`line-clamp-1 ${status.className}`}>
            {status.text}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Acciones",
      icon: DotsIcon,
      headerClassName: "w-24",
      cellClassName: "w-24",
      render: (account) => {
        const canResend = account.account_status === "pending_activation";
        const canUnlock = account.is_blocked;
        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={busy || !canResend}
              aria-busy={resendingId === account.id ? "true" : undefined}
              aria-label="Reenviar invitación de activación"
              title={
                canResend
                  ? "Reenviar invitación de activación"
                  : "Solo disponible para cuentas pendientes de activación"
              }
              onClick={() => resendInvitation(account.id)}
              className="rounded-lg p-1 text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-transparent dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              {resendingId === account.id ? (
                <HourglassIcon className="size-4" />
              ) : (
                <SendIcon className="size-4" />
              )}
            </button>
            <button
              type="button"
              disabled={busy || !canUnlock}
              aria-busy={unlockingId === account.id ? "true" : undefined}
              aria-label={
                canUnlock ? "Desbloquear acceso" : "La cuenta no está bloqueada"
              }
              title={
                canUnlock ? "Desbloquear acceso" : "La cuenta no está bloqueada"
              }
              onClick={() => unlockAccount(account.id)}
              className="rounded-lg p-1 text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-transparent dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              {unlockingId === account.id ? (
                <HourglassIcon className="size-4" />
              ) : (
                <KeyIcon className="size-4" />
              )}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <main
      className="flex h-full min-w-0 flex-col overflow-hidden text-neutral-700 dark:text-neutral-100"
      id="main-content"
    >
      <SectionHeader
        title="Cuentas y accesos"
        action={
          <Button type="button" onClick={() => setInviting(true)}>
            <PlusIcon className="size-4" /> Registrar e invitar
          </Button>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <form
          onSubmit={applyFilters}
          className="flex flex-wrap items-center gap-2 mb-4"
        >
          <h2 className="m-0 mr-auto text-sm text-neutral-700 dark:text-neutral-100">
            Cuentas{" "}
            <span className="text-neutral-600 dark:text-neutral-400">
              ({accounts.length})
            </span>
          </h2>
          <div className="flex-1 min-w-48 max-w-sm">
            <Input
              type="search"
              value={searchInput}
              maxLength={100}
              placeholder="Buscar por nombre o correo"
              onChange={(e) => setSearchInput(e.target.value)}
              icon={SearchIcon}
            />
          </div>
          <Select
            value={statusInput}
            onChange={(e) => setStatusInput(e.target.value)}
          >
            <option value="">Todas</option>
            <option value="active">Activos</option>
            <option value="pending_activation">Pendientes</option>
            <option value="inactive">Desactivadas</option>
          </Select>
          <Button type="submit">Buscar cuenta</Button>
          {hasFilters && (
            <Button
              variant="secondary"
              type="button"
              onClick={clearFilters}
              className="px-2 py-1.5"
            >
              Limpiar
            </Button>
          )}
        </form>

        <Table
          columns={columns}
          data={accounts}
          keyExtractor={(account) => account.id}
          isLoading={isLoading}
          skeletonRows={8}
          emptyMessage={
            hasFilters
              ? "Sin cuentas para los filtros aplicados."
              : "No hay cuentas registradas."
          }
        />
      </div>

      {inviting && (
        <InvitationModal
          areas={areas}
          onClose={() => setInviting(false)}
          onUpdate={reload}
        />
      )}
    </main>
  );
}
