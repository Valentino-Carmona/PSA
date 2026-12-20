import { apiClient } from '@/utils/apiClient';
import type { LoginRequest, AuthResponse } from '~types/auth';

export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },
};
