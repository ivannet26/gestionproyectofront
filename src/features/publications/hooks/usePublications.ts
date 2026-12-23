import { useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Publication,
  PublicationCreateData,
  PublicationFilters,
  PublicationUpdateData,
} from "../../../core/interfaces/publication.interface";
import {
  applyToPublication,
  createPublication,
  listPublications,
  publicationErrorText,
  updatePublication,
} from "../../../core/services/publicationService";
import { refreshProjectState } from "../../home/utils/projectQueries";
import { useAuth } from "../../../hooks/useAuth";

export function usePublications({
  search,
  state,
  project_id: projectId,
}: PublicationFilters = {}) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const filters = { search, state, project_id: projectId };
  const queryKey = ["publications", user?.id, filters] as const;
  const query = useQuery<Publication[]>({
    queryKey,
    queryFn: () => listPublications(filters),
    enabled: Boolean(user),
  });

  function invalidatePublications() {
    void queryClient.invalidateQueries({
      queryKey: ["publications", user?.id],
    });
  }

  async function create(payload: PublicationCreateData) {
    const created = await createPublication(payload);
    refreshProjectState(queryClient, created.project.id);
    invalidatePublications();
    return created;
  }

  async function update(
    publicationId: number,
    payload: PublicationUpdateData,
  ) {
    const updated = await updatePublication(publicationId, payload);
    refreshProjectState(queryClient, updated.project.id);
    invalidatePublications();
    return updated;
  }

  async function apply(publicationId: number) {
    const updated = await applyToPublication(publicationId);
    refreshProjectState(queryClient, updated.project.id);
    invalidatePublications();
    return updated;
  }

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.error ? publicationErrorText(query.error) : "",
    refetch: query.refetch,
    create,
    update,
    apply,
  };
}
