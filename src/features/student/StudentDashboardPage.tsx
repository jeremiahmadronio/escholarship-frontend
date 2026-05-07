import { useNavigate } from 'react-router-dom';
import { Award, BookOpen, FileText, Search, ShieldCheck } from 'lucide-react';

const MATCHED_PROGRAMS = [
  {
    id: 1,
    tag: 'STEM · Nationwide',
    title: 'DOST-SEI Merit & RA 7687 Scholarship',
    allowance: '₱7,000 / mo',
    deadline: 'August 31, 2026',
  },
  {
    id: 2,
    tag: 'CHED · Region IV-A',
    title: 'CHED Tulong Dunong & Full Merit Program',
    allowance: '₱5,000 / mo',
    deadline: 'September 15, 2026',
  },
];

const RECENT_APPLICATIONS = [
  {
    id: 'APP-2026-001',
    title: 'CHED Merit Scholarship for STEM',
    provider: 'Commission on Higher Education',
    date: 'Jan 22, 2026',
    status: 'Under Review',
  },
  {
    id: 'APP-2026-002',
    title: 'Foundation Digital Skills Fellowship',
    provider: 'Ayala Foundation',
    date: 'Jan 18, 2026',
    status: 'Approved',
  },
];

const StudentDashboardPage = () => {
  const navigate = useNavigate();

  const kpis = [
    {
      label: 'Matched Grants',
      value: '6',
      sub: 'Eligible for STEM track',
      icon: BookOpen,
    },
    {
      label: 'Applications Submitted',
      value: '2',
      sub: '1 under review',
      icon: FileText,
    },
    {
      label: 'Awarded Grants',
      value: '1',
      sub: 'Active fellowship grant',
      icon: Award,
    },
    {
      label: 'Verified GWA',
      value: '1.45',
      sub: 'Verified via Form 138',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Student Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Welcome back, <strong className="text-slate-700">Fransee Azucena</strong> &middot; UP Los Baños
          </p>
        </div>
        <button
          onClick={() => navigate('/student/scholarships')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors w-fit"
        >
          <Search size={15} />
          <span>Browse Scholarships</span>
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

      {/* Main 2-Column Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Matched Scholarships */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Top Matched Scholarships
              </h2>
              <p className="text-xs text-slate-500">
                Programs matching your GWA and academic profile.
              </p>
            </div>
            <button
              onClick={() => navigate('/student/scholarships')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {MATCHED_PROGRAMS.map((program) => (
              <div
                key={program.id}
                className="rounded-lg border border-slate-200 p-4 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-semibold text-primary bg-primary/8 px-2 py-0.5 rounded">
                    {program.tag}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">
                    {program.allowance}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {program.title}
                </h3>
                <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-xs">
                  <span className="text-slate-500">
                    Deadline: {program.deadline}
                  </span>
                  <button
                    onClick={() => navigate('/student/scholarships')}
                    className="font-semibold text-primary hover:underline"
                  >
                    Apply &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Applications
              </h2>
              <p className="text-xs text-slate-500">
                Track the live review status of your submissions.
              </p>
            </div>
            <button
              onClick={() => navigate('/student/applications')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Manage
            </button>
          </div>

          <div className="space-y-3">
            {RECENT_APPLICATIONS.map((app) => (
              <div
                key={app.id}
                className="rounded-lg border border-slate-200 p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 font-medium">{app.id}</p>
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {app.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {app.provider} &middot; {app.date}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${
                    app.status === 'Approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {app.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardPage;
