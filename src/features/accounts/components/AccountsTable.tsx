import UserIcon from "../../../shared/icons/user/UserIcon";
import AtIcon from "../../../shared/icons/AtIcon";
import StackIcon from "../../../shared/icons/StackIcon";
import AdminIcon from "../../../shared/icons/user/AdminIcon";
import ActivityIcon from "../../../shared/icons/ActivityIcon";
import DotsIcon from "../../../shared/icons/actions/DotsIcon";
import Avatar from "../../../shared/components/Avatar/Avatar";
import Table, {
  type TableColumn,
} from "../../../shared/components/Table/Table";
import { roleLabel } from "../../auth/roles";
import type { Account } from "../../../core/interfaces/auth.interface";
import AccountActions from "./AccountActions";

interface AccountsTableProps {
  accounts: Account[];
  isLoading: boolean;
  hasFilters: boolean;
  actionState: {
    busy: boolean;
    resendingId?: number;
    unlockingId?: number;
    onResend: (id: number) => void;
    onUnlock: (id: number) => void;
  };
}

function accountStatusDisplay(account: Account) {
  if (account.active) return { text: "Activo", className: "text-emerald-500" };
  if (account.delivery_status === "failed")
    return { text: "Rechazado", className: "text-red-600 dark:text-red-400" };
  return { text: "Pendiente", className: "text-amber-500" };
}

function renderAreas(account: Account) {
  const names = account.areas?.map((area) => area.name) ?? [];
  if (names.length === 0) {
    return (
      <span className="truncate">
        {account.role === "ADMINISTRADOR" ? "Acceso global" : "Sin áreas"}
      </span>
    );
  }
  const visible = names.slice(0, 2);
  const rest = names.length - visible.length;
  return (
    <div className="flex min-w-0 items-center gap-1">
      <span className="truncate">{visible.join(", ")}</span>
      {rest > 0 && (
        <span className="shrink-0 rounded-lg bg-neutral-100 px-1.5 py-0.5 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
          +{rest}
        </span>
      )}
    </div>
  );
}

export default function AccountsTable({
  accounts,
  isLoading,
  hasFilters,
  actionState,
}: AccountsTableProps) {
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
      render: (account) => <span className="truncate">{account.email}</span>,
    },
    {
      key: "areas",
      header: "Áreas",
      icon: StackIcon,
      headerClassName: "w-44",
      cellClassName: "w-44",
      render: renderAreas,
    },
    {
      key: "role",
      header: "Rol",
      icon: AdminIcon,
      headerClassName: "w-32",
      cellClassName: "w-32",
      render: (account) => <span>{roleLabel(account.role)}</span>,
    },
    {
      key: "active",
      header: "Estado",
      icon: ActivityIcon,
      headerClassName: "w-28",
      cellClassName: "w-28",
      render: (account) => {
        const status = accountStatusDisplay(account);
        return <span className={status.className}>{status.text}</span>;
      },
    },
    {
      key: "actions",
      header: "Acciones",
      icon: DotsIcon,
      headerClassName: "w-24",
      cellClassName: "w-24",
      render: (account) => (
        <AccountActions
          account={account}
          busy={actionState.busy}
          resendingId={actionState.resendingId}
          unlockingId={actionState.unlockingId}
          actions={{
            onResend: actionState.onResend,
            onUnlock: actionState.onUnlock,
          }}
        />
      ),
    },
  ];

  return (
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
  );
}
