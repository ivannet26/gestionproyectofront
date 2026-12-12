import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

export type DetailKind = "proyecto" | "equipo" | "trabajador";

export interface DetailSelection {
  kind: DetailKind;
  id: number;
}

const PARAM = "detalle";
const kinds = new Set<DetailKind>(["proyecto", "equipo", "trabajador"]);

function parse(value: string | null): DetailSelection | null {
  if (!value) return null;
  const [kind, rawId] = value.split(":");
  const id = Number(rawId);
  if (!kinds.has(kind as DetailKind) || !Number.isSafeInteger(id) || id <= 0) {
    return null;
  }
  return { kind: kind as DetailKind, id };
}

export function useDetailPanel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selection = useMemo(
    () => parse(searchParams.get(PARAM)),
    [searchParams],
  );

  const open = useCallback(
    (kind: DetailKind, id: number) => {
      const next = new URLSearchParams(searchParams);
      next.set(PARAM, `${kind}:${id}`);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const close = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    if (!next.has(PARAM)) return;
    next.delete(PARAM);
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  return { selection, open, close };
}
