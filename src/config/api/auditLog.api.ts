import { API_BASE_URL, STORAGE_KEYS } from '../constants';
import { apiClient } from './client';
import type { PageResponse } from '../../features/admin/providers/provider.types';

export interface AuditLogSummaryItem {
  id: number;
  performedBy: string;
  performedByEmail: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: number | null;
  remarks: string | null;
  ipAddress: string | null;
  createdAt: string;
}

const AUDIT_LOGS_ENDPOINT = '/admin/audit-logs';

export const auditLogApi = {
  getTable: (params: {
    page?: number;
    size?: number;
    search?: string;
    role?: string;
  }) => {
    const query = new URLSearchParams();
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 6));
    if (params.search?.trim()) {
      query.set('search', params.search.trim());
    }
    if (params.role && params.role !== 'all') {
      query.set('role', params.role.toUpperCase());
    }
    return apiClient.get<PageResponse<AuditLogSummaryItem>>(
      `${AUDIT_LOGS_ENDPOINT}/table?${query.toString()}`
    );
  },

  exportCsv: async (params: { search?: string; role?: string }) => {
    const query = new URLSearchParams();
    if (params.search?.trim()) {
      query.set('search', params.search.trim());
    }
    if (params.role && params.role !== 'all') {
      query.set('role', params.role.toUpperCase());
    }
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const qs = query.toString();
    const response = await fetch(
      `${API_BASE_URL}${AUDIT_LOGS_ENDPOINT}/export${qs ? `?${qs}` : ''}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    if (!response.ok) {
      throw new Error(`Failed to export audit logs (${response.status})`);
    }
    return response.blob();
  },
};
