import { useNavigate } from 'react-router-dom';
import {
  Building2,
  FileText,
  GraduationCap,
  History,
  Users,
} from 'lucide-react';

const RECENT_PROVIDERS = [
  {
    id: 'prov-1',
    name: 'Lumina Education Foundation',
    rep: 'Catherine Reyes',
    programs: 4,
    date: 'May 28, 2026',
    status: 'Active',
  },
  {
    id: 'prov-2',
    name: 'Bayanihan Scholarship Fund',
    rep: 'Miguel Santos',
    programs: 6,
    date: 'May 24, 2026',
    status: 'Active',
  },
  {
    id: 'prov-3',
    name: 'NextGen Academic Trust',
    rep: 'Andrea Lim',
    programs: 2,
    date: 'May 19, 2026',
    status: 'Disabled',
  },
  {
    id: 'prov-4',
    name: 'Pacific Youth Initiative',
    rep: 'Daniel Cruz',
    programs: 3,
    date: 'May 14, 2026',
    status: 'Active',
  },
];

const LATEST_ACTIVITY = [
  {
    id: 1,
    action: 'Created provider account',
    target: 'Lumina Education Foundation',
    time: 'May 28, 2026 · 09:14',
  },
  {
    id: 2,
    action: 'Deactivated provider account',
    target: 'NextGen Academic Trust',
    time: 'May 26, 2026 · 16:02',
  },
  {
    id: 3,
    action: 'Suspended user account',
    target: 'Janelle Dela Cruz',
    time: 'May 24, 2026 · 11:37',
  },
  {
    id: 4,
    action: 'Sent password reset link',
    target: 'Rafael Garcia',
    time: 'May 22, 2026 · 08:51',
  },
];

const AdminDashboardPage = () => {
  const navigate = useNavigate();

  const kpis = [
    {
      label: 'Total Providers',
      value: '4',
      sub: '3 active organizations',
      icon: Building2,
    },
    {
      label: 'Registered Students',
      value: '3,450',
      sub: 'Verified accounts',
      icon: Users,
    },
    {
      label: 'Active Programs',
      value: '18',
      sub: 'Published nationwide',
      icon: GraduationCap,
    },
    {
      label: 'Total Applications',
      value: '12,102',
      sub: '2,450 pending evaluation',
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Platform governance overview, provider onboardings, and system
            activity.
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/audit')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors w-fit"
        >
          <History size={15} />
          <span>Audit Trail</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-xl p-5 border border-slate-200 flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {kpi.label}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">
                  {kpi.value}
                </p>
                <p className="text-xs text-slate-400 mt-1">{kpi.sub}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Icon size={18} />
              </div>
            </div>
          );
        })}
      </div>

      {/* System Health Bar */}
      <div className="bg-white rounded-xl border border-slate-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
          <p className="text-sm font-semibold text-slate-900">
            System Status: Operational
            <span className="font-normal text-slate-500 ml-2">
              &middot; Core services online &middot; AES-256 &amp; 2FA enabled
            </span>
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/providers')}
          className="text-xs font-semibold text-primary hover:underline w-fit"
        >
          Manage Providers &rarr;
        </button>
      </div>

      {/* Main 2-Column Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Provider Onboardings */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Provider Onboardings
              </h2>
              <p className="text-xs text-slate-500">
                Latest organizations added to the platform.
              </p>
            </div>
            <button
              onClick={() => navigate('/admin/providers')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Organization</th>
                  <th className="px-6 py-3 font-semibold">Programs</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RECENT_PROVIDERS.map((org) => (
                  <tr key={org.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900">{org.name}</p>
                      <p className="text-xs text-slate-500">
                        {org.rep} &middot; {org.date}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {org.programs}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          org.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {org.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest System Activity */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Latest Activity
              </h2>
              <p className="text-xs text-slate-500">
                Recent administrative actions.
              </p>
            </div>
            <button
              onClick={() => navigate('/admin/audit')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Audit Log
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {LATEST_ACTIVITY.map((log) => (
              <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-semibold text-slate-900">
                  {log.action}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {log.target} &middot; {log.time}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
