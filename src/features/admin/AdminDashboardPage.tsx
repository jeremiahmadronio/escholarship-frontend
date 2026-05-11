import { useNavigate } from 'react-router-dom';
import {
  Building2,
  FileText,
  GraduationCap,
  History,
  MoreVertical,
  Users,
} from 'lucide-react';
import { StatsGrid, type StatItem } from '../../components/ui/StatsCard';
import DataTable, {
  type DataTableColumn,
  type DataTableFilter,
} from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import {
  PROVIDER_ACCOUNTS,
  type ProviderRow,
} from './providerData';

const KPI_ITEMS: StatItem[] = [
  {
    label: 'Total Providers',
    value: '4',
    sublabel: '3 active organizations',
    icon: Building2,
  },
  {
    label: 'Registered Students',
    value: '3,450',
    sublabel: 'Verified accounts',
    icon: Users,
  },
  {
    label: 'Active Programs',
    value: '18',
    sublabel: 'Published nationwide',
    icon: GraduationCap,
  },
  {
    label: 'Total Applications',
    value: '12,102',
    sublabel: '2,450 pending evaluation',
    icon: FileText,
  },
];

const PROVIDER_FILTERS: DataTableFilter<ProviderRow>[] = [
  { key: 'all', label: 'All' },
  {
    key: 'active',
    label: 'Active',
    predicate: (row) => row.status === 'Active',
  },
  {
    key: 'disabled',
    label: 'Disabled',
    predicate: (row) => row.status === 'Disabled',
  },
];

const AdminDashboardPage = () => {
  const navigate = useNavigate();

  const columns: DataTableColumn<ProviderRow>[] = [
    {
      key: 'organization',
      header: 'Organization',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-primary font-bold text-xs flex items-center justify-center shrink-0">
            {row.code}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{row.name}</p>
            <p className="text-xs text-slate-400">{row.type}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'representative',
      header: 'Representative',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.rep}</p>
          <p className="text-xs text-slate-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'programs',
      header: 'Programs',
      render: (row) => (
        <span className="font-bold text-primary">{row.programs}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date Created',
      render: (row) => <span className="text-slate-600">{row.date}</span>,
    },
    {
      key: 'status',
      header: 'Account Status',
      render: (row) => (
        <StatusBadge
          label={row.status}
          tone={row.status === 'Active' ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: () => (
        <button
          type="button"
          onClick={() => navigate('/admin/providers')}
          aria-label="Manage provider"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <MoreVertical size={16} />
        </button>
      ),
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

      {/* Reusable KPI Cards */}
      <StatsGrid items={KPI_ITEMS} />

      {/* Reusable DataTable */}
      <DataTable
        data={PROVIDER_ACCOUNTS}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search organization, rep, or email..."
        searchFilter={(row, q) =>
          row.name.toLowerCase().includes(q) ||
          row.rep.toLowerCase().includes(q) ||
          row.email.toLowerCase().includes(q)
        }
        filters={PROVIDER_FILTERS}
        pageSize={6}
      />
    </div>
  );
};

export default AdminDashboardPage;
