import { apiClient } from './client';

export interface StudentProfileSetupPayload {
  birthdate: string;
  contactNo: string;
  school: string;
  course: string;
  yearLevel: string;
  city: string;
  province: string;
  gpa?: number;
  street?: string;
  barangay?: string;
  zipCode?: string;
  middleName?: string;
}

export const studentApi = {
  completeSetup: (payload: StudentProfileSetupPayload) =>
    apiClient.put<{ profileCompleted: boolean }>(
      '/student/profile/setup',
      payload
    ),
};
