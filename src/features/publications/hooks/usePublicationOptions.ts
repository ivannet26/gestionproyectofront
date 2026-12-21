import { useCallback, useEffect, useState } from "react";
import type { PublicationOptions } from "../../../core/interfaces/publication.interface";
import {
  getPublicationOptions,
  publicationErrorText,
} from "../../../core/services/publicationService";

export function usePublicationOptions(enabled: boolean) {
  const [data, setData] = useState<PublicationOptions | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    getPublicationOptions()
      .then((options) => {
        if (!active) return;
        setData(options);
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
  }, [enabled, reloadKey]);

  const retry = useCallback(() => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  }, []);

  return { data, loading, error, retry };
}