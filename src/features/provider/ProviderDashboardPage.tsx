import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  GraduationCap,
  PlusCircle,
  Users,
} from 'lucide-react';
import { StatsGrid, type StatItem } from '../../components/ui/StatsCard';
import DataTable, {
  type DataTableColumn,
  type DataTableFilter,
} from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';

interface ProgramRow {
  id: string;
  title: string;
  sector: string;
  slots: string;
  applicants: number;
  status: 'Published' | 'Closed';
}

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

const ACTIVE_PROGRAMS: ProgramRow[] = [
  {
    id: 'prog-1',
    title: 'CHED Merit Scholarship for STEM',
    sector: 'STEM · Nationwide',
    slots: '342 / 500',
    applicants: 3962,
    status: 'Published',
  },
  {
    id: 'prog-2',
    title: 'Regional Tertiary Education Subsidy',
    sector: 'General · Region IV-A',
    slots: '250 / 250',
    applicants: 1840,
    status: 'Closed',
  },
  {
    id: 'prog-3',
    title: 'Priority Science & Agri Grant',
    sector: 'Agriculture · Region IV-A',
    slots: '48 / 150',
    applicants: 538,
    status: 'Published',
  },
];

const KPI_ITEMS: StatItem[] = [
  {
    label: 'Published Programs',
    value: '3',
    sublabel: '2 open for applications',
    icon: BookOpen,
  },
  {
    label: 'Total Applicants',
    value: '6,340',
    sublabel: 'Across all active cycles',
    icon: Users,
  },
  {
    label: 'Active Scholars',
    value: '845',
    sublabel: '640 / 900 slots filled',
    icon: GraduationCap,
  },
  {
    label: 'Pending Review',
    value: '2,450',
    sublabel: 'Awaiting GWA verification',
    icon: Clock,
  },
];

const PROGRAM_FILTERS: DataTableFilter<ProgramRow>[] = [
  { key: 'all', label: 'All' },
  {
    key: 'published',
    label: 'Published',
    predicate: (row) => row.status === 'Published',
  },
  {
    key: 'closed',
    label: 'Closed',
    predicate: (row) => row.status === 'Closed',
  },
];

const ProviderDashboardPage = () => {
  const navigate = useNavigate();
  const maxCount = Math.max(...MONTHLY_APPS.map((m) => m.count));

  const columns: DataTableColumn<ProgramRow>[] = [
    {
      key: 'title',
      header: 'Program',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-400">{row.sector}</p>
        </div>
      ),
    },
    {
      key: 'slots',
      header: 'Slots Filled',
      render: (row) => <span className="text-slate-600">{row.slots}</span>,
    },
    {
      key: 'applicants',
      header: 'Applicants',
      render: (row) => (
        <span className="font-bold text-primary">
          {row.applicants.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status}
          tone={row.status === 'Published' ? 'success' : 'neutral'}
        />
      ),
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

      {/* Reusable KPI Cards */}
      <StatsGrid items={KPI_ITEMS} />

      {/* Charts / Pipeline Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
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

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs flex flex-col justify-between">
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

      {/* Reusable DataTable */}
      <DataTable
        data={ACTIVE_PROGRAMS}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search scholarship program..."
        searchFilter={(row, q) =>
          row.title.toLowerCase().includes(q) ||
          row.sector.toLowerCase().includes(q)
        }
        filters={PROGRAM_FILTERS}
        pageSize={6}
      />
    </div>
  );
};

export default ProviderDashboardPage;
