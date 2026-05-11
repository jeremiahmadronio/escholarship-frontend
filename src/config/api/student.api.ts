import { apiClient } from './client';
import type { PageResponse } from '../../features/admin/providers/provider.types';

export interface StudentSummaryItem {
  userId: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
  fullName: string;
  email: string;
  photoUrl: string | null;
  loginMethod: 'MANUAL' | 'GOOGLE';
  createdAt: string;
  lastLoginAt: string | null;
  accountStatus: string;
}

const ADMIN_STUDENTS_ENDPOINT = '/admin/students';

export const studentApi = {
  getTable: (params: {
    page?: number;
    size?: number;
    search?: string;
    loginMethod?: string;
  }) => {
    const query = new URLSearchParams();
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 6));
    if (params.search?.trim()) {
      query.set('search', params.search.trim());
    }
    if (params.loginMethod && params.loginMethod !== 'ALL') {
      query.set('loginMethod', params.loginMethod.toUpperCase());
    }
    return apiClient.get<PageResponse<StudentSummaryItem>>(
      `${ADMIN_STUDENTS_ENDPOINT}/table?${query.toString()}`
    );
  },
};
