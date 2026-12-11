import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  BarChart3,
  Building2,
  CalendarDays,
  ChevronRight,
  History,
  LoaderCircle,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import StatusBadge from '../../components/ui/StatusBadge';
import { TrendPanel } from '../../components/reports/TrendPanel';
import { CHART_COLORS } from '../../components/reports/ChartColors';
import { API_BASE_URL } from '../../config/constants';
import bannerSvg from '../../assets/escholar-banner-.svg';
import {
  adminDashboardApi,
  type AdminDashboardOverview,
} from '../../config/api/dashboard.api';
import {
  adminSettingsApi,
  type AdminProfileData,
} from '../../config/api/adminSettings.api';
import { ADMIN_PROFILE_UPDATED_EVENT } from '../../layouts/Sidebar';

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

const toTitleCase = (value: string) =>
  value
    .trim()
    .replace(/\S+/g, (word) => word[0].toUpperCase() + word.slice(1).toLowerCase());

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('') || 'AC';

const resolveAvatarSrc = (avatarUrl: string | null) => {
  if (!avatarUrl) return null;
  return avatarUrl.startsWith('/') ? `${API_ORIGIN}${avatarUrl}` : avatarUrl;
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

const formatActionLabel = (action: string) =>
  action
    .split('_')
    .filter(Boolean)
    .map((word) => word[0] + word.slice(1).toLowerCase())
    .join(' ');

const getStatusTone = (status: string): 'success' | 'danger' | 'warning' => {
  if (status === 'ACTIVE') return 'success';
  if (status === 'LOCKED') return 'danger';
  return 'warning';
};

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<AdminDashboardOverview | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [failedAvatarIds, setFailedAvatarIds] = useState<Record<number, boolean>>({});

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [dashboardRes, profileRes] = await Promise.all([
        adminDashboardApi.getOverview(),
        adminSettingsApi.getProfile().catch(() => null),
      ]);
      if (dashboardRes.data) {
        setOverview(dashboardRes.data);
      }
      if (profileRes?.data) {
        setAdminProfile(profileRes.data);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to load dashboard overview.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();

    const handleProfileUpdated = (event: Event) => {
      const custom = event as CustomEvent<AdminProfileData | undefined>;
      if (custom.detail) {
        setAdminProfile(custom.detail);
      }
    };
    window.addEventListener(ADMIN_PROFILE_UPDATED_EVENT, handleProfileUpdated);
    return () => {
      window.removeEventListener(
        ADMIN_PROFILE_UPDATED_EVENT,
        handleProfileUpdated
      );
    };
  }, [fetchDashboard]);

  const adminFullName = adminProfile
    ? [adminProfile.firstName, adminProfile.lastName, adminProfile.suffix]
        .map((part) => part?.trim() ?? '')
        .filter(Boolean)
        .join(' ')
    : '';

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const counts = overview?.counts;
  const students15d = (overview?.last15DaysTrend ?? []).reduce(
    (sum, p) => sum + p.students,
    0
  );
  const providers15d = (overview?.last15DaysTrend ?? []).reduce(
    (sum, p) => sum + p.providers,
    0
  );

  const kpiCards = [
    {
      label: 'Total Providers',
      value: isLoading && !counts ? '—' : (counts?.totalProviders ?? 0),
      sublabel: `${counts?.activeProviders ?? 0} active`,
      icon: Building2,
      highlight: true,
    },
    {
      label: 'Registered Students',
      value: isLoading && !counts ? '—' : (counts?.totalStudents ?? 0),
      sublabel: `${counts?.activeStudents ?? 0} active`,
      icon: Users,
      highlight: false,
    },
    {
      label: 'Sign-Ups (15d)',
      value: isLoading && !overview ? '—' : students15d + providers15d,
      sublabel: `${students15d} students · ${providers15d} providers`,
      icon: UserPlus,
      highlight: false,
    },
    {
      label: 'Archive & Deleted',
      value:
        isLoading && !counts
          ? '—'
          : (counts?.archivedAccounts ?? 0) +
            (counts?.recentlyDeletedAccounts ?? 0),
      sublabel: `${counts?.archivedAccounts ?? 0} archived · ${counts?.recentlyDeletedAccounts ?? 0} deleted`,
      icon: Archive,
      highlight: false,
    },
  ];

  const quickAccessCards = [
    {
      label: 'Providers',
      sublabel: 'Manage organizations',
      path: '/admin/providers',
      icon: Building2,
      bg: 'bg-primary text-white',
      iconBg: 'bg-white/15 text-white',
      subText: 'text-blue-100',
    },
    {
      label: 'Students',
      sublabel: 'View accounts',
      path: '/admin/users',
      icon: Users,
      bg: 'bg-amber-500 text-white',
      iconBg: 'bg-white/20 text-white',
      subText: 'text-amber-50',
    },
    {
      label: 'Reports',
      sublabel: 'Growth analytics',
      path: '/admin/reports',
      icon: BarChart3,
      bg: 'bg-slate-800 text-white',
      iconBg: 'bg-white/15 text-white',
      subText: 'text-slate-300',
    },
    {
      label: 'Archive',
      sublabel: 'Deleted & archived',
      path: '/admin/archive',
      icon: Archive,
      bg: 'bg-sky-600 text-white',
      iconBg: 'bg-white/15 text-white',
      subText: 'text-sky-100',
    },
  ];

  const recentAccounts = overview?.recentAccounts ?? [];
  const recentAuditLogs = overview?.recentAuditLogs ?? [];

  return (
    <div className="space-y-5">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={() => setErrorMessage('')}
            className="rounded p-1 hover:bg-red-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main 2-Column Dashboard Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Main Column */}
        <div className="space-y-6 xl:col-span-8">
          {/* Clean Hero Welcome Banner (no buttons overlapping the illustration) */}
          <section className="relative overflow-hidden rounded-2xl border border-blue-100/90 bg-[#EDF3FF] shadow-2xs">
            <img
              src={bannerSvg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
            />
            <div className="relative z-10 max-w-md p-6 sm:p-7">
              <h1 className="text-2xl font-extrabold tracking-tight text-primary sm:text-[26px]">
                Hello, {adminFullName || 'System Admin'}!
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Welcome back! Here&apos;s your platform overview for today.
              </p>

              <div className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-slate-700">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays size={15} className="shrink-0 text-primary" />
                  {todayFormatted}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Users size={15} className="shrink-0 text-primary" />
                  {counts?.activeProviders ?? 0} active providers ·{' '}
                  {counts?.activeStudents ?? 0} active students
                </span>
              </div>
            </div>
          </section>

          {/* 4 KPI Cards */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Platform Overview
              </h2>
              <button
                type="button"
                onClick={() => navigate('/admin/reports')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Full report <ArrowRight size={13} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {kpiCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className={`flex flex-col justify-between rounded-2xl border p-4 shadow-2xs transition-all ${
                      card.highlight
                        ? 'border-primary bg-primary text-white'
                        : 'border-slate-200/90 bg-white text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          card.highlight ? 'text-blue-100' : 'text-slate-500'
                        }`}
                      >
                        {card.label}
                      </span>
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          card.highlight
                            ? 'bg-white/15 text-white'
                            : 'bg-blue-50 text-primary'
                        }`}
                      >
                        <Icon size={16} />
                      </div>
                    </div>
                    <div className="mt-3">
                      <p className="text-2xl font-extrabold leading-tight">
                        {card.value}
                      </p>
                      <p
                        className={`mt-1 truncate text-[11px] ${
                          card.highlight ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {card.sublabel}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 15-Day Registrations Trend */}
          <TrendPanel
            title="Last 15 Days Registrations"
            description="Daily student and provider sign-ups"
            rangeLabel={overview?.trendRangeLabel}
            data={(overview?.last15DaysTrend ?? []).map((item) => ({
              label: item.label,
              students: item.students,
              providers: item.providers,
            }))}
            series={[
              {
                key: 'students',
                label: 'Students',
                color: CHART_COLORS.primary,
              },
              {
                key: 'providers',
                label: 'Providers',
                color: CHART_COLORS.amber,
              },
            ]}
            valueNoun="registrations"
            isLoading={isLoading}
            height={230}
          />
        </div>

        {/* Right Side Column */}
        <div className="space-y-6 xl:col-span-4">
          {/* Quick Access Tiles */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Quick Access
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {quickAccessCards.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`flex flex-col items-start justify-between rounded-xl p-3.5 text-left transition-transform hover:-translate-y-0.5 ${item.bg}`}
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.iconBg}`}
                    >
                      <Icon size={16} />
                    </div>
                    <div className="mt-3">
                      <p className="text-sm font-bold leading-tight">
                        {item.label}
                      </p>
                      <p className={`mt-0.5 text-[11px] ${item.subText}`}>
                        {item.sublabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recent Registrations */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <h2 className="text-base font-bold text-slate-900">
                Recent Sign-Ups
              </h2>
              <button
                type="button"
                onClick={() => navigate('/admin/users')}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200"
                aria-label="View all accounts"
              >
                <ChevronRight size={15} />
              </button>
            </div>

            {isLoading ? (
              <div className="flex h-44 items-center justify-center text-sm text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle size={15} className="animate-spin text-primary" />
                  Loading...
                </span>
              </div>
            ) : recentAccounts.length === 0 ? (
              <div className="flex h-44 items-center justify-center text-sm text-slate-400">
                No registered accounts yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentAccounts.map((row) => {
                  const isProvider = row.role === 'PROVIDER';
                  const displayName = toTitleCase(row.name);
                  const avatarSrc = resolveAvatarSrc(row.avatarUrl);
                  const targetPath = isProvider
                    ? `/admin/providers/${row.userId}`
                    : `/admin/users/${row.userId}`;

                  return (
                    <button
                      key={row.userId}
                      type="button"
                      onClick={() => navigate(targetPath)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50/80"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {avatarSrc && !failedAvatarIds[row.userId] ? (
                          <img
                            src={avatarSrc}
                            alt={displayName}
                            onError={() =>
                              setFailedAvatarIds((prev) => ({
                                ...prev,
                                [row.userId]: true,
                              }))
                            }
                            className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
                          />
                        ) : (
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                              isProvider
                                ? 'border-blue-100 bg-blue-50 text-primary'
                                : 'border-slate-200 bg-slate-100 text-slate-700'
                            }`}
                          >
                            {getInitials(displayName)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {displayName}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {isProvider ? 'Provider' : 'Student'}
                          </p>
                        </div>
                      </div>
                      <StatusBadge
                        label={toTitleCase(row.status)}
                        tone={getStatusTone(row.status)}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Audit Activity */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <History size={16} className="text-primary" />
                <h2 className="text-base font-bold text-slate-900">
                  Recent Activity
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/audit')}
                className="text-xs font-semibold text-primary hover:underline"
              >
                View all
              </button>
            </div>

            {isLoading ? (
              <div className="flex h-40 items-center justify-center text-sm text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle size={15} className="animate-spin text-primary" />
                  Loading...
                </span>
              </div>
            ) : recentAuditLogs.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-sm text-slate-400">
                No recent activity recorded.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentAuditLogs.map((log) => (
                  <div key={log.id} className="px-5 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        {formatActionLabel(log.action)}
                      </p>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {log.actorName || log.actorEmail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
