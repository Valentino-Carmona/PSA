// Valores exactos de los enums Java del backend
export type ProjectStatus = 'INITIATED' | 'IN_PROGRESS' | 'TRANSITION';
export type ProjectType = 'DEVELOPMENT' | 'IMPLEMENTATION';
export type FinancingType = 'FIXED_PRICE' | 'TIME_AND_MATERIAL';

export interface Project {
  id: number;
  name: string;
  clientId: number;
  clientName?: string; // Optional if we populate it in backend
  type?: ProjectType; // Optional in Summary
  billingType?: FinancingType; // Optional in Summary
  status: ProjectStatus;
  budget?: number; // Presupuesto
  startDate?: string;
  endDate?: string;
  leaderId?: string; // UUID from backend
  tagNames?: string[];
}

export type ProjectSortField = 'name' | 'type' | 'status' | 'budget' | 'clientId';
export type SortDirection = 'asc' | 'desc';

export interface ProjectQueryParams {
  search?: string;
  status?: ProjectStatus | '';
  type?: ProjectType | '';
  tag?: string;
  sort?: ProjectSortField;
  dir?: SortDirection;
}
