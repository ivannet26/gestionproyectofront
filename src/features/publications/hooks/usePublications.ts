import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
import { publicationMatchesFilters } from "../utils/publication";
import { refreshProjectState } from "../../home/utils/projectQueries";

export function usePublications({
  search,
  state,
  project_id: projectId,
}: PublicationFilters = {}) {
  const queryClient = useQueryClient();
  const [data, setData] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    listPublications({ search, state, project_id: projectId })
      .then((response) => {
        if (!active) return;
        setData(Array.isArray(response) ? response : []);
        setError("");
      })
      .catch((failure: unknown) => {
        if (active) setError(publicationErrorText(failure));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, state, projectId, reloadKey]);

  const refetch = useCallback(() => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  }, []);

  const matches = useCallback(
    (publication: Publication) =>
      publicationMatchesFilters(publication, {
        search,
        state,
        project_id: projectId,
      }),
    [search, state, projectId],
  );

  const create = useCallback(
    async (payload: PublicationCreateData) => {
      const created = await createPublication(payload);
      refreshProjectState(queryClient, created.project.id);
      setData((current) =>
        matches(created)
          ? [created, ...current.filter((item) => item.id !== created.id)]
          : current,
      );
      return created;
    },
    [matches, queryClient],
  );

  const update = useCallback(
    async (publicationId: number, payload: PublicationUpdateData) => {
      const updated = await updatePublication(publicationId, payload);
      refreshProjectState(queryClient, updated.project.id);
      setData((current) =>
        current
          .map((item) => (item.id === updated.id ? updated : item))
          .filter(matches),
      );
      return updated;
    },
    [matches, queryClient],
  );

  const apply = useCallback(
    async (publicationId: number) => {
      const updated = await applyToPublication(publicationId);
      refreshProjectState(queryClient, updated.project.id);
      setData((current) =>
        current
          .map((item) => (item.id === updated.id ? updated : item))
          .filter(matches),
      );
      return updated;
    },
    [matches, queryClient],
  );

  return { data, loading, error, refetch, create, update, apply };
}
