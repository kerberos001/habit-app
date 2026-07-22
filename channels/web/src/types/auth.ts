// src/types/auth.ts
export interface User {
  id: string;
  username: string;
  role: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}