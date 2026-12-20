export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'DONE';

export interface Task {
  id: number;
  name: string;
  projectId: number;
  ticketId?: number;
  status: TaskStatus;
  estimatedHours: number;
  assignedResourceId?: string;
  tagNames?: string[];
}

export interface CreateTaskPayload {
  name: string;
  estimatedHours: number;
  ticketId?: number;
  assignedResourceId?: string;
  tagNames?: string[];
}

export interface TaskQueryParams {
  estado?: string;
  nombre?: string;
}
