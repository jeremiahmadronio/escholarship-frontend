import { apiClient } from './client';

export interface ProviderProfileData {
  userId: number;
  email: string;
  organizationName: string;
  organizationType: string;
  representativeName: string;
  designation: string | null;
  contactPhone: string | null;
  website: string | null;
  logoUrl: string | null;
}

export interface UpdateProviderProfilePayload {
  organizationName: string;
  representativeName: string;
  designation?: string;
  contactPhone?: string;
  website?: string;
}

export interface ChangeProviderPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const providerSettingsApi = {
  getProfile: () =>
    apiClient.get<ProviderProfileData>('/provider/settings/profile'),
  updateProfile: (payload: UpdateProviderProfilePayload) =>
    apiClient.put<ProviderProfileData>('/provider/settings/profile', payload),
  changePassword: (payload: ChangeProviderPasswordPayload) =>
    apiClient.patch<void>('/provider/settings/password', payload),
  uploadLogo: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.postFormData<ProviderProfileData>(
      '/provider/settings/logo',
      formData
    );
  },
};
