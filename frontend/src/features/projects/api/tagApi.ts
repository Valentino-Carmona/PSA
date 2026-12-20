import { apiClient } from '@/utils/apiClient';

export const tagApi = {
  getAllTags: async (): Promise<string[]> => {
    const response = await apiClient.get('/tags');
    return response.data;
  },
  getProjectTags: async (): Promise<string[]> => {
    const response = await apiClient.get('/tags/projects');
    return response.data;
  },
  getTaskTags: async (): Promise<string[]> => {
    const response = await apiClient.get('/tags/tasks');
    return response.data;
  },
};
