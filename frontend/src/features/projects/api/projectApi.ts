import { apiClient } from '@/utils/apiClient';
import type { Project, ProjectQueryParams } from '~types/project';

export const projectApi = {
  getProjects: async (params?: ProjectQueryParams): Promise<Project[]> => {
    // Mapear los parámetros del frontend al backend
    const backendParams: Record<string, string> = {};
    if (params?.search) backendParams.nombre = params.search;
    if (params?.type) backendParams.tipo = params.type;
    if (params?.status) backendParams.estado = params.status;
    if (params?.tag) backendParams.tag = params.tag;

    const response = await apiClient.get('/proyectos', { params: backendParams });
    return response.data;
  },
  
  deleteProject: async (id: number): Promise<void> => {
    await apiClient.delete(`/proyectos/${id}`);
  },

  createProject: async (payload: Record<string, unknown>): Promise<void> => {
    await apiClient.post('/proyectos', payload);
  },

  addTag: async (id: number, tagName: string): Promise<Project> => {
    const response = await apiClient.post(`/proyectos/${id}/tags`, tagName, {
      headers: { 'Content-Type': 'text/plain' }
    });
    return response.data;
  },

  removeTag: async (id: number, tagName: string): Promise<Project> => {
    const response = await apiClient.delete(`/proyectos/${id}/tags`, {
      params: { tagName }
    });
    return response.data;
  },
};
