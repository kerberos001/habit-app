// src/store/configStore.ts
import { create } from 'zustand';
import { configService } from '../services/config.service';
import type { AppConfigs } from '../types/config';

interface ConfigStore {
  configs: AppConfigs;
  isLoading: boolean;
  error: string | null;
  fetchConfigs: () => Promise<void>;
}

export const useConfigStore = create<ConfigStore>((set) => ({
  configs: {},
  isLoading: false,
  error: null,

  fetchConfigs: async () => {
    set({ isLoading: true, error: null });
    try {
      const configs = await configService.getConfigs();
      set({ configs, isLoading: false });
    } catch (error: any) {
      set({ isLoading: false, error: error.message || 'Error al cargar configuraciones' });
    }
  },
}));