import { apiClient } from '@/utils/apiClient';
import type { Task, CreateTaskPayload, TaskQueryParams } from '~types/task';

export const taskApi = {
  getProjectTasks: async (projectId: number, params?: TaskQueryParams): Promise<Task[]> => {
    const activeParams = Object.fromEntries(
      Object.entries(params || {}).filter(([_, v]) => v != null && v !== '')
    );
    const response = await apiClient.get(`/proyectos/${projectId}/tareas`, { params: activeParams });
    return response.data;
  },

  createTask: async (projectId: number, payload: CreateTaskPayload): Promise<Task> => {
    const response = await apiClient.post(`/proyectos/${projectId}/tareas`, payload);
    return response.data;
  },

  getTaskById: async (taskId: number): Promise<Task> => {
    const response = await apiClient.get(`/tareas/${taskId}`);
    return response.data;
  },

  updateTask: async (taskId: number, payload: Partial<CreateTaskPayload>): Promise<Task> => {
    const response = await apiClient.put(`/tareas/${taskId}`, payload);
    return response.data;
  },

  activateTask: async (taskId: number): Promise<Task> => {
    const response = await apiClient.put(`/tareas/${taskId}/activar`);
    return response.data;
  },

  deactivateTask: async (taskId: number): Promise<Task> => {
    const response = await apiClient.put(`/tareas/${taskId}/desactivar`);
    return response.data;
  },

  deleteTask: async (taskId: number): Promise<void> => {
    await apiClient.delete(`/tareas/${taskId}`);
  },

  addTag: async (taskId: number, tagName: string): Promise<Task> => {
    const response = await apiClient.post(`/tareas/${taskId}/tags`, tagName, {
      headers: { 'Content-Type': 'text/plain' }
    });
    return response.data;
  },

  removeTag: async (taskId: number, tagName: string): Promise<Task> => {
    const response = await apiClient.delete(`/tareas/${taskId}/tags`, {
      params: { tagName }
    });
    return response.data;
  },
};
