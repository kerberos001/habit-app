// src/store/permissionStore.ts
import { create } from 'zustand';
import { permissionService } from '../services/permission.service';
import type { Permission } from '../types/permission';

interface PermissionStore {
  permissions: Permission[];
  isLoading: boolean;
  error: string | null;
  fetchPermissions: () => Promise<void>;
  hasPermission: (permission: Permission) => boolean;
}

export const usePermissionStore = create<PermissionStore>((set, get) => ({
  permissions: [],
  isLoading: false,
  error: null,

  fetchPermissions: async () => {
    set({ isLoading: true, error: null });
    try {
      const permissions = await permissionService.getPermissions();
      set({ permissions, isLoading: false });
    } catch (error: any) {
      set({ isLoading: false, error: error.message || 'Error al cargar permisos' });
    }
  },

  // Helper global para validar si el usuario tiene un permiso específico en la UI
  hasPermission: (permission) => {
    return get().permissions.includes(permission);
  },
}));