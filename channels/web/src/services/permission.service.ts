// src/services/permission.service.ts
import { axiosClient } from '../api/axiosClient';
import type { Permission } from '../types/permission';

export const permissionService = {
  getPermissions: async (): Promise<Permission[]> => {
    const response = await axiosClient.get<Permission[]>('/auth/permissions');
    return response.data;
  },
};