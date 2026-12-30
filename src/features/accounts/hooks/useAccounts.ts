import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getActiveAreaOptions } from "../../../core/services/organizationService";
import {
  listAccounts,
  resendInvitation,
  unlockAccount,
} from "../../../core/services/authService";
import {
  ApiError,
  checkSession,
  errorText,
  sessionVersion,
} from "../../../core/api/httpClient";
import type {
  Account,
  SessionArea,
} from "../../../core/interfaces/auth.interface";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import type { AccountFilters } from "../types";

export function useActiveAreas() {
  const { isAdmin } = useAuth();
  const epoch = sessionVersion();
  return useQuery<SessionArea[]>({
    queryKey: ["admin-areas", epoch],
    enabled: isAdmin,
    queryFn: ({ signal }) => {
      checkSession(epoch);
      return getActiveAreaOptions(signal);
    },
    retry: false,
  });
}

export function useAccounts(filters: AccountFilters = {}) {
  const { search = "", status } = filters;
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: accounts = [],
    refetch: refetchAccounts,
    isLoading: accountsLoading,
  } = useQuery<Account[]>({
    queryKey: ["accounts"],
    queryFn: listAccounts,
  });

  const {
    data: areas = [],
    refetch: refetchAreas,
    isLoading: areasLoading,
  } = useActiveAreas();

  const resendMutation = useMutation({
    mutationFn: resendInvitation,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      addToast({
        icon: "success",
        title: "Invitación enviada",
        message: result.detail,
      });
    },
    onError: (failure) => {
      const inProgress = failure instanceof ApiError && failure.status === 409;
      addToast({
        icon: inProgress ? "alert" : "error",
        title: inProgress ? "Envío en curso" : "No se pudo reenviar",
        message: errorText(failure),
      });
    },
  });

  const unlockMutation = useMutation({
    mutationFn: unlockAccount,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      addToast({
        icon: "success",
        title: "Acceso desbloqueado",
        message: result.detail,
      });
    },
    onError: (failure) => {
      const notBlocked = failure instanceof ApiError && failure.status === 409;
      addToast({
        icon: notBlocked ? "alert" : "error",
        title: notBlocked ? "Sin bloqueo activo" : "No se pudo desbloquear",
        message: errorText(failure),
      });
    },
  });

  const visibleAccounts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return accounts.filter((account) => {
      if (status !== undefined && account.account_status !== status) return false;
      if (!term) return true;
      return (
        account.name.toLowerCase().includes(term) ||
        account.email.toLowerCase().includes(term)
      );
    });
  }, [accounts, search, status]);

  const reload = async () => {
    await Promise.all([refetchAccounts(), refetchAreas()]);
  };

  return {
    isLoading: accountsLoading || areasLoading,
    accounts: visibleAccounts,
    areas,
    busy: resendMutation.isPending || unlockMutation.isPending,
    resendingId: resendMutation.isPending ? resendMutation.variables : undefined,
    unlockingId: unlockMutation.isPending ? unlockMutation.variables : undefined,
    resendInvitation: resendMutation.mutate,
    unlockAccount: unlockMutation.mutate,
    reload,
  };
}
