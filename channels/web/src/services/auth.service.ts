// src/services/auth.service.ts
import { axiosClient } from '../api/axiosClient';
import type { LoginFormValues } from '../components/login/schema';
import type { LoginResponse } from '../types/auth';

export const authService = {
  login: async (credentials: Omit<LoginFormValues, 'keepLoggedIn'>): Promise<LoginResponse> => {
    // Enviamos solo username y password al backend como indica tu curl
    const response = await axiosClient.post<LoginResponse>('/auth/login', {
      username: credentials.username,
      password: credentials.password,
    });
    return response.data;
  },
};