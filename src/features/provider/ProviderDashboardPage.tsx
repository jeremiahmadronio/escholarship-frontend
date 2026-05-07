import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  GraduationCap,
  PlusCircle,
  Users,
} from 'lucide-react';

const MONTHLY_APPS = [
  { month: 'Jan', count: 420 },
  { month: 'Feb', count: 680 },
  { month: 'Mar', count: 1240 },
  { month: 'Apr', count: 990 },
  { month: 'May', count: 1580 },
  { month: 'Jun', count: 2100 },
  { month: 'Jul', count: 2870 },
];

const PIPELINE_STATS = [
  { label: 'Pending Screening', count: 2450, pct: 53, color: 'bg-amber-500' },
  { label: 'Under Review', count: 1660, pct: 36, color: 'bg-primary' },
  { label: 'Accepted Scholars', count: 845, pct: 18, color: 'bg-emerald-500' },
];

const ACTIVE_PROGRAMS = [
  {
    title: 'CHED Merit Scholarship for STEM',
    slots: '342 / 500',
    applicants: 3962,
    status: 'Published',
  },
  {
    title: 'Regional Tertiary Education Subsidy',
    slots: '250 / 250',
    applicants: 1840,
    status: 'Closed',
  },
  {
    title: 'Priority Science & Agri Grant',
    slots: '48 / 150',
    applicants: 538,
    status: 'Published',
  },
];

const ProviderDashboardPage = () => {
  const navigate = useNavigate();
  const maxCount = Math.max(...MONTHLY_APPS.map((m) => m.count));

  const kpis = [
    {
      label: 'Published Programs',
      value: '3',
      sub: '2 open for applications',
      icon: BookOpen,
    },
    {
      label: 'Total Applicants',
      value: '6,340',
      sub: 'Across all active cycles',
      icon: Users,
    },
    {
      label: 'Active Scholars',
      value: '845',
      sub: '640 / 900 slots filled',
      icon: GraduationCap,
    },
    {
      label: 'Pending Review',
      value: '2,450',
      sub: 'Awaiting GWA verification',
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Provider Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            CHED Region IV-A &middot; Grant programs, applicant pipeline, and
            scholar overview.
          </p>
        </div>
        <button
          onClick={() => navigate('/provider/programs/create')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors w-fit"
        >
          <PlusCircle size={15} />
          <span>Create Scholarship</span>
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

      {/* Charts / Pipeline Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Applications Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-900">
              Monthly Application Volume
            </h2>
            <p className="text-xs text-slate-500">
              Submitted student applications from Jan to Jul 2026.
            </p>
          </div>
          <div className="h-44 flex items-end justify-between gap-3 pt-4">
            {MONTHLY_APPS.map((item) => {
              const heightPct = Math.round((item.count / maxCount) * 100);
              return (
                <div
                  key={item.month}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[11px] font-semibold text-slate-500">
                    {item.count >= 1000
                      ? `${(item.count / 1000).toFixed(1)}k`
                      : item.count}
                  </span>
                  <div
                    className="w-full max-w-[42px] bg-primary rounded-t-md transition-all"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-xs font-medium text-slate-500">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pipeline Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Applicant Pipeline
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Distribution of current applications by stage.
            </p>
            <div className="space-y-4">
              {PIPELINE_STATS.map((stage) => (
                <div key={stage.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700">
                      {stage.label}
                    </span>
                    <span className="font-bold text-slate-900">
                      {stage.count.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${stage.color}`}
                      style={{ width: `${stage.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => navigate('/provider/applicants')}
            className="mt-6 text-xs font-semibold text-primary hover:underline text-left"
          >
            Open Applicant Pipeline &rarr;
          </button>
        </div>
      </div>

      {/* Active Programs Summary */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            My Scholarship Programs
          </h2>
          <button
            onClick={() => navigate('/provider/programs')}
            className="text-xs font-semibold text-primary hover:underline"
          >
            View All Programs
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold">Program</th>
                <th className="px-6 py-3 font-semibold">Slots Filled</th>
                <th className="px-6 py-3 font-semibold">Applicants</th>
                <th className="px-6 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ACTIVE_PROGRAMS.map((prog) => (
                <tr key={prog.title} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-semibold text-slate-900">
                    {prog.title}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">{prog.slots}</td>
                  <td className="px-6 py-3.5 text-slate-600">
                    {prog.applicants.toLocaleString()}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        prog.status === 'Published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {prog.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboardPage;
