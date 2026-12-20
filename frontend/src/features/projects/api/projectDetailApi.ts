import { apiClient } from '@/utils/apiClient';
import type { Project } from '~types/project';

export const projectDetailApi = {
  getProject: async (id: number): Promise<Project> => {
    const response = await apiClient.get(`/proyectos/${id}`);
    return response.data;
  },
};
