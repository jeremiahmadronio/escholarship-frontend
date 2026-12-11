import { apiClient } from './client';
import type { UserGrowthTrendPoint } from './reports.api';

export interface DashboardCounts {
  totalProviders: number;
  activeProviders: number;
  totalStudents: number;
  activeStudents: number;
  archivedAccounts: number;
  recentlyDeletedAccounts: number;
}

export interface RecentAccountItem {
  userId: number;
  role: 'PROVIDER' | 'STUDENT';
  name: string;
  email: string;
  avatarUrl: string | null;
  status: string;
  createdAt: string;
}

export interface RecentAuditLogItem {
  id: number;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: number | null;
  remarks: string | null;
  createdAt: string;
}

export interface AdminDashboardOverview {
  counts: DashboardCounts;
  recentAccounts: RecentAccountItem[];
  recentAuditLogs: RecentAuditLogItem[];
  last15DaysTrend: UserGrowthTrendPoint[];
  trendRangeLabel: string;
}

export const adminDashboardApi = {
  getOverview: () =>
    apiClient.get<AdminDashboardOverview>('/admin/dashboard/overview'),
};
