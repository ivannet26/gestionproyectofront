import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import {
  getMyWorkSummary,
  type MyWorkSummaryResponse,
} from "../../../core/services/myWorkService";

export function useMyWorkSummary() {
  const { user } = useAuth();

  const { data, isLoading, isError, error } = useQuery<MyWorkSummaryResponse>({
    queryKey: ["my-work-summary"],
    enabled: user !== null,
    queryFn: () => getMyWorkSummary(),
    staleTime: 1000 * 60 * 5,
  });

  return {
    summary: data,
    isLoading,
    isError,
    error,
    user,
  };
}
