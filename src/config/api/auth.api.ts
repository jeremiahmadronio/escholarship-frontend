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
  checkEmail: (email: string) =>
    apiClient.get<{ available: boolean }>(
      `/auth/check-email?email=${encodeURIComponent(email.trim())}`
    ),

  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponse>('/auth/login', payload),

  verifyMfa: (payload: MfaVerifyPayload) =>
    apiClient.post<AuthResponse>('/auth/mfa/verify', payload),

  resendMfa: (email: string) =>
    apiClient.post<void>('/auth/mfa/resend', { email }),

  registerStudent: (payload: RegisterStudentPayload) =>
    apiClient.post<AuthResponse>('/auth/register', payload),

  googleAuth: (idToken: string) =>
    apiClient.post<AuthResponse>('/auth/google', { idToken }),

  forgotPassword: (email: string) =>
    apiClient.post<void>('/auth/forgot-password', { email }),

  verifyResetCode: (payload: MfaVerifyPayload) =>
    apiClient.post<void>('/auth/forgot-password/verify', payload),

  resetPassword: (payload: {
    email: string;
    code: string;
    newPassword: string;
  }) => apiClient.post<void>('/auth/forgot-password/reset', payload),

  getMe: () => apiClient.get<AuthResponse>('/auth/me'),

  logout: (refreshToken?: string | null) =>
    apiClient.post<void>('/auth/logout', refreshToken ? { refreshToken } : {}),
};
