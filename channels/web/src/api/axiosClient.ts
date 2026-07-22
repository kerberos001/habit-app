// src/api/axiosClient.ts
import axios from 'axios';
import { useAuthStore } from '../store/authStore';


export const axiosClient = axios.create({
  baseURL: 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adjuntar el Bearer Token automáticamente
axiosClient.interceptors.request.use(
  (config) => {
    // Obtenemos el estado actual directamente del store de Zustand sin usar hooks
    const token = useAuthStore.getState().accessToken;
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);