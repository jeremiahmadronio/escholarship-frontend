import { apiClient } from './client';

export interface StudentSettingsProfileData {
  userId: number;
  email: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  suffix: string | null;
  contactNo: string | null;
  school: string | null;
  course: string | null;
  yearLevel: string | null;
  gpa: number | null;
  photoUrl: string | null;
}

export interface UpdateStudentSettingsProfilePayload {
  firstName: string;
  middleName?: string;
  lastName: string;
  suffix?: string;
  contactNo?: string;
  school?: string;
  course?: string;
  yearLevel?: string;
  gpa?: number;
}

export interface ChangeStudentPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const studentSettingsApi = {
  getProfile: () =>
    apiClient.get<StudentSettingsProfileData>('/student/settings/profile'),

  updateProfile: (payload: UpdateStudentSettingsProfilePayload) =>
    apiClient.put<StudentSettingsProfileData>(
      '/student/settings/profile',
      payload
    ),

  uploadPhoto: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.postFormData<StudentSettingsProfileData>(
      '/student/settings/photo',
      formData
    );
  },

  changePassword: (payload: ChangeStudentPasswordPayload) =>
    apiClient.patch<void>('/student/settings/password', payload),
};
