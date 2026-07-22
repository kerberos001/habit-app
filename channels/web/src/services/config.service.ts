// src/services/config.service.ts
import { axiosClient } from '../api/axiosClient';
import type { AppConfigs } from '../types/config';

export const configService = {
  getConfigs: async (): Promise<AppConfigs> => {
    const response = await axiosClient.get<AppConfigs>('/core/configs');
    return response.data;
  },
};