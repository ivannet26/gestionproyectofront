import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { getMyWorkSummary } from "../services";

export function useMyWorkSummary() {
  const { user } = useAuth();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-work-summary", user?.id],
    enabled: user !== null,
    queryFn: getMyWorkSummary,
    staleTime: 5 * 60 * 1000,
  });

  return {
    summary: data,
    isLoading,
    isError,
  };
}
