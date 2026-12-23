import { useQuery } from "@tanstack/react-query";
import type { PublicationOptions } from "../../../core/interfaces/publication.interface";
import {
  getPublicationOptions,
  publicationErrorText,
} from "../../../core/services/publicationService";
import { useAuth } from "../../../hooks/useAuth";

export function usePublicationOptions(enabled: boolean) {
  const { user } = useAuth();
  const query = useQuery<PublicationOptions>({
    queryKey: ["publicationOptions", user?.id],
    queryFn: getPublicationOptions,
    enabled: enabled && Boolean(user),
  });

  return {
    data: query.data ?? null,
    loading: query.isLoading,
    error: query.error ? publicationErrorText(query.error) : "",
    retry: () => void query.refetch(),
  };
}
