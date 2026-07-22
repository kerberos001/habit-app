// store/auth/types.ts

import type { LoginFormValues } from "../../components/login/schema";
import type { User } from "../../types/auth";


export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthActions {
  login: (credentials: Omit<LoginFormValues, 'keepLoggedIn'>) => Promise<void>;
  logout: () => void;
  setAccessToken: (token: string) => void;
  clearError: () => void;
}

export type AuthSlice = AuthState & AuthActions;
