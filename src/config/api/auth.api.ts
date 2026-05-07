import type { Role } from '../../types';
import { apiClient } from './client';

export interface AuthResponse {
  mfaRequired: boolean;
  accessToken?: string;
  refreshToken?: string;
  userId?: number;
  email: string;
  role: Role;
  profileCompleted: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterStudentPayload {
  firstName: string;
  lastName: string;
  middleName?: string;
  email: string;
  password: string;
}

export interface MfaVerifyPayload {
  email: string;
  code: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponse>('/auth/login', payload),

  verifyMfa: (payload: MfaVerifyPayload) =>
    apiClient.post<AuthResponse>('/auth/mfa/verify', payload),

  registerStudent: (payload: RegisterStudentPayload) =>
    apiClient.post<AuthResponse>('/auth/register', payload),

  googleAuth: (idToken: string) =>
    apiClient.post<AuthResponse>('/auth/google', { idToken }),

  getMe: () => apiClient.get<AuthResponse>('/auth/me'),

  logout: (refreshToken?: string | null) =>
    apiClient.post<void>('/auth/logout', refreshToken ? { refreshToken } : {}),
};
