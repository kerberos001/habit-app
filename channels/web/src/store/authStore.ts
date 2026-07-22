// src/store/authStore.ts
import { create } from 'zustand';
import axios from 'axios';
import type { User } from '../types/auth';
import { authService } from '../services/auth.service';
import { useI18nStore } from './i18nStore';
import { useConfigStore } from './configStore'; // <-- Nuevo
import { usePermissionStore } from './permissionStore'; // <-- Nuevo
import type { LoginFormValues } from '../components/login/schema';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (credentials: LoginFormValues) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export const useAuthStore = create<AuthStore>((set) => ({
  ...initialState,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      // 1. Login
      const data = await authService.login(credentials);
      
      // 2. Guardar sesión inmediatamente en memoria para activar el interceptor
      set({
        user: data.user,
        accessToken: data.access_token,
        isAuthenticated: true,
        error: null,
      });

      // 3. Inicialización paralela del ecosistema global del sistema
      await Promise.all([
        useI18nStore.getState().fetchTranslations('es'),
        useConfigStore.getState().fetchConfigs(),
        usePermissionStore.getState().fetchPermissions(),
      ]);

      // 4. Finalizar carga con todo el entorno listo
      set({ isLoading: false });

    } catch (error: any) {
      let errorMessage = 'Error de conexión con el servidor';
      
      if (axios.isAxiosError(error) && error.response) {
        errorMessage = error.response.data?.message || 'Credenciales inválidas';
      }
      
      set({ 
        isLoading: false, 
        error: errorMessage,
        isAuthenticated: false,
        accessToken: null,
        user: null
      });
    }
  },

  logout: () => set({ ...initialState }),
  clearError: () => set({ error: null }),
}));