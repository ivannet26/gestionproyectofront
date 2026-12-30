import type { FormEvent } from "react";
import SearchIcon from "../../../shared/icons/actions/SearchIcon";
import Button from "../../../shared/components/Button/Button";
import Input from "../../../shared/components/Input/Input";
import Select from "../../../shared/components/Select/Select";

interface AccountsFilterBarProps {
  count: number;
  search: string;
  status: string;
  hasFilters: boolean;
  actions: {
    onSearchChange: (value: string) => void;
    onStatusChange: (value: string) => void;
    onSubmit: (e: FormEvent<HTMLFormElement>) => void;
    onClear: () => void;
  };
}

export default function AccountsFilterBar({
  count,
  search,
  status,
  hasFilters,
  actions,
}: AccountsFilterBarProps) {
  return (
    <form
      onSubmit={actions.onSubmit}
      className="flex flex-wrap items-center gap-2 mb-4"
    >
      <h2 className="m-0 mr-auto text-sm text-neutral-700 dark:text-neutral-100">
        Cuentas{" "}
        <span className="text-neutral-600 dark:text-neutral-400">({count})</span>
      </h2>
      <div className="flex-1 min-w-48 max-w-sm">
        <Input
          type="search"
          value={search}
          maxLength={100}
          placeholder="Buscar por nombre o correo"
          onChange={(e) => actions.onSearchChange(e.target.value)}
          icon={SearchIcon}
        />
      </div>
      <Select
        value={status}
        onChange={(e) => actions.onStatusChange(e.target.value)}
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
          onClick={actions.onClear}
          className="px-2 py-1.5"
        >
          Limpiar
        </Button>
      )}
    </form>
  );
}
