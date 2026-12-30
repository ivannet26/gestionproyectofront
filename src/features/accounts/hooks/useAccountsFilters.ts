import { useState } from "react";
import type { FormEvent } from "react";
import type { AccountStatus } from "../../../core/interfaces/auth.interface";

export function useAccountsFilters() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusInput, setStatusInput] = useState("");
  const [appliedStatus, setAppliedStatus] = useState<AccountStatus | undefined>(
    undefined,
  );

  const hasFilters = appliedSearch !== "" || appliedStatus !== undefined;

  const applyFilters = (e: FormEvent<HTMLFormElement>) => {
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

  return {
    searchInput,
    statusInput,
    appliedSearch: appliedSearch || undefined,
    appliedStatus,
    hasFilters,
    setSearchInput,
    setStatusInput,
    applyFilters,
    clearFilters,
  };
}
