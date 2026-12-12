import { useQuery } from "@tanstack/react-query";
import { getWorkerById } from "../../core/services/workerService";
import { listAreas } from "../../core/services/organizationService";
import type { Worker } from "../../core/interfaces/worker.interface";
import type { Area } from "../../core/interfaces/organization.interface";

export function useWorkerDetail(workerId: number) {
  const enabled = Number.isInteger(workerId) && workerId > 0;
  const { data = null, isLoading } = useQuery<Worker>({
    queryKey: ["worker", workerId],
    queryFn: () => getWorkerById(workerId),
    enabled,
  });
  const { data: areas = [] } = useQuery<Area[]>({
    queryKey: ["areas"],
    queryFn: listAreas,
    select: (rows) => (Array.isArray(rows) ? rows : []),
  });
  const areaName =
    data?.area != null
      ? (areas.find((area) => area.id === data.area)?.name ?? `Área #${data.area}`)
      : "Sin área";
  return { worker: data, areaName, isLoading };
}
