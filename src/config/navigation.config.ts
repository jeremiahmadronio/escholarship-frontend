import type { Role } from '../types';

export interface NavItem {
  label: string;
  path: string;
}

export const ROLE_NAVIGATION: Record<Role, NavItem[]> = {
  STUDENT: [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Browse Scholarships', path: '/student/scholarships' },
    { label: 'My Applications', path: '/student/applications' },
    { label: 'Settings', path: '/settings' },
  ],
  PROVIDER: [
    { label: 'Dashboard', path: '/provider/dashboard' },
    { label: 'Programs', path: '/provider/programs' },
    { label: 'Applicants', path: '/provider/applicants' },
    { label: 'Verification', path: '/provider/verification' },
    { label: 'Settings', path: '/settings' },
  ],
  ADMIN: [
    { label: 'Dashboard', path: '/admin/dashboard' },
    { label: 'Providers', path: '/admin/providers' },
    { label: 'Verifications', path: '/admin/verifications' },
    { label: 'Users', path: '/admin/users' },
    { label: 'Audit Trail', path: '/admin/audit-logs' },
    { label: 'Settings', path: '/settings' },
  ],
};
