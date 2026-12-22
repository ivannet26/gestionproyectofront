import { useState } from "react";
import { useRecoveryRequests } from "../RecoveryRequests/useRecoveryRequests";
import UserIcon from "../../../shared/icons/user/UserIcon";
import AtIcon from "../../../shared/icons/AtIcon";
import ActivityIcon from "../../../shared/icons/ActivityIcon";
import ClockIcon from "../../../shared/icons/ClockIcon";
import SearchIcon from "../../../shared/icons/actions/SearchIcon";
import Avatar from "../../../shared/components/Avatar/Avatar";
import Input from "../../../shared/components/Input/Input";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import Table, {
  type TableColumn,
} from "../../../shared/components/Table/Table";
import type { RecoveryRequest } from "../../../core/interfaces/auth.interface";

export default function RecoveryRequestsPage() {
  const [searchInput, setSearchInput] = useState("");
  const { requests, isLoading } = useRecoveryRequests({
    search: searchInput.trim() || undefined,
  });
  const hasFilters = searchInput.trim() !== "";

  const columns: TableColumn<RecoveryRequest>[] = [
    {
      key: "name",
      header: "Usuario",
      icon: UserIcon,
      headerClassName: "w-64",
      cellClassName: "w-64",
      render: (entry) => (
        <div className="flex items-center gap-2 min-w-0">
          <Avatar name={entry.name} size="sm" className="rounded-full" />
          <span className="truncate">{entry.name}</span>
        </div>
      ),
    },
    {
      key: "email",
      header: "Correo",
      icon: AtIcon,
      headerClassName: "w-64",
      cellClassName: "w-64",
      render: (entry) => (
        <span className="truncate block">{entry.email}</span>
      ),
    },
    {
      key: "requested_at",
      header: "Solicitado",
      icon: ClockIcon,
      headerClassName: "w-48",
      cellClassName: "w-48",
      render: (entry) => (
        <span className="truncate block">
          {new Date(entry.requested_at).toLocaleString("es-PE")}
        </span>
      ),
    },
    {
      key: "status",
      header: "Estado",
      icon: ActivityIcon,
      headerClassName: "w-32",
      cellClassName: "w-32",
      render: (entry) => (
        <span
          className={`truncate block ${
            entry.status === "resolved"
              ? "text-emerald-500"
              : "text-amber-500"
          }`}
        >
          {entry.status === "resolved" ? "Restablecida" : "Pendiente"}
        </span>
      ),
    },
  ];

  return (
    <main
      className="h-full min-w-0 overflow-y-auto text-neutral-700 dark:text-neutral-100"
      id="main-content"
    >
      <SectionHeader title="Recuperaciones" />

      <div className="flex flex-wrap items-center gap-2 mb-6">
        <h2 className="m-0 mr-auto text-sm text-neutral-700 dark:text-neutral-100">
          Solicitudes{" "}
          <span className="text-neutral-600 dark:text-neutral-400">
            ({requests.length})
          </span>
        </h2>

        <div className="relative flex-1 min-w-48 max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-neutral-600 dark:text-neutral-400" />
          <Input
            type="search"
            value={searchInput}
            maxLength={100}
            placeholder="Buscar por nombre o correo"
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-8!"
          />
        </div>
      </div>

      <Table
        columns={columns}
        data={requests}
        keyExtractor={(entry) => entry.id}
        isLoading={isLoading}
        skeletonRows={6}
        emptyMessage={
          hasFilters
            ? "Sin solicitudes para los filtros aplicados."
            : "No hay solicitudes de recuperación."
        }
      />
    </main>
  );
}
