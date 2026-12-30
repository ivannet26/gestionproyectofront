import type { AccountStatus } from "../../core/interfaces/auth.interface";

export interface AccountFilters {
  search?: string;
  status?: AccountStatus;
}

export interface AreaSelection {
  key: number;
  value: string;
}
