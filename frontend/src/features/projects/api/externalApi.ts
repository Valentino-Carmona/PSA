import { apiClient } from '@/utils/apiClient';

export interface ExternalClient {
  id: number;
  'razon social'?: string;  // La API externa usa este campo con espacio
  CUIT?: string;
  [key: string]: unknown;
}

export interface ExternalResource {
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
  rolId: string;
}

export const externalApi = {
  /**
   * Obtiene la lista de clientes desde el backend (que lo proxea desde CLIENTS_API_URL).
   * Si la API externa cae, el backend devuelve 503 y este método retorna [].
   */
  getClients: async (): Promise<ExternalClient[]> => {
    try {
      const response = await apiClient.get('/clientes');
      // La API devuelve { value: [...], Count: N } — extraemos el array
      const data = response.data;
      if (Array.isArray(data)) return data;
      if (data?.value && Array.isArray(data.value)) return data.value;
      return [];
    } catch {
      // Degradación graceful: si la API externa cae no bloqueamos el formulario
      return [];
    }
  },

  /**
   * Obtiene la lista de recursos disponibles desde el backend (proxy a RESOURCES_API_URL).
   */
  getResources: async (): Promise<ExternalResource[]> => {
    try {
      const response = await apiClient.get('/recursos');
      const data = response.data;
      if (Array.isArray(data)) return data;
      if (data?.value && Array.isArray(data.value)) return data.value;
      return [];
    } catch {
      // Degradación graceful
      return [];
    }
  },
};
