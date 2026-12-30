import { useQuery } from "@tanstack/react-query";
import { listAreas } from "../../../../core/services/organizationService";
import type { Area } from "../../../../core/interfaces/organization.interface";

export function useOrganizationNav() {
  const { data: areas = [], isLoading } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    select: (data) =>
      Array.isArray(data) ? data.filter((area) => area.active) : [],
  });

  return { areas, isLoading };
}
