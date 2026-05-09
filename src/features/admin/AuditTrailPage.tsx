import { Download } from 'lucide-react';
import DataTable, {
  type DataTableColumn,
  type DataTableFilter,
} from '../../components/ui/DataTable';

type AuditCategory = 'Provider' | 'User' | 'Account' | 'System';

interface AuditLogEntry {
  id: string;
  actor: string;
  initials: string;
  action: string;
  record: string;
  category: AuditCategory;
  timestamp: string;
}

const AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'audit-1',
    actor: 'Jeremiah Madronio',
    initials: 'JM',
    action: 'Created provider account',
    record: 'Lumina Education Foundation',
    category: 'Provider',
    timestamp: 'May 28, 2026 · 09:14',
  },
  {
    id: 'audit-2',
    actor: 'Jeremiah Madronio',
    initials: 'JM',
    action: 'Deactivated provider account',
    record: 'NextGen Academic Trust',
    category: 'Provider',
    timestamp: 'May 26, 2026 · 16:02',
  },
  {
    id: 'audit-3',
    actor: 'Jeremiah Madronio',
    initials: 'JM',
    action: 'Suspended user account',
    record: 'Janelle Dela Cruz',
    category: 'User',
    timestamp: 'May 24, 2026 · 11:37',
  },
  {
    id: 'audit-4',
    actor: 'Jeremiah Madronio',
    initials: 'JM',
    action: 'Sent password reset link',
    record: 'Rafael Garcia',
    category: 'Account',
    timestamp: 'May 22, 2026 · 08:51',
  },
  {
    id: 'audit-5',
    actor: 'System',
    initials: 'S',
    action: 'Nightly account sync completed',
    record: '3,450 student records',
    category: 'System',
    timestamp: 'May 21, 2026 · 02:00',
  },
  {
    id: 'audit-6',
    actor: 'Jeremiah Madronio',
    initials: 'JM',
    action: 'Updated administrator permissions',
    record: 'Admin access policy',
    category: 'Account',
    timestamp: 'May 19, 2026 · 14:25',
  },
];

const AUDIT_FILTERS: DataTableFilter<AuditLogEntry>[] = [
  { key: 'all', label: 'All' },
  {
    key: 'provider',
    label: 'Provider',
    predicate: (row) => row.category === 'Provider',
  },
  {
    key: 'user',
    label: 'User',
    predicate: (row) => row.category === 'User',
  },
  {
    key: 'account',
    label: 'Account',
    predicate: (row) => row.category === 'Account',
  },
  {
    key: 'system',
    label: 'System',
    predicate: (row) => row.category === 'System',
  },
];

const CATEGORY_STYLES: Record<AuditCategory, string> = {
  Provider: 'border border-blue-100 bg-blue-50 text-blue-800',
  User: 'border border-purple-100 bg-purple-50 text-purple-700',
  Account: 'border border-orange-100 bg-orange-50 text-orange-700',
  System: 'border border-slate-200 bg-slate-100 text-slate-600',
};

const escapeCsvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

const exportAuditLog = () => {
  const headers = ['Performed By', 'Action', 'Record', 'Type', 'Timestamp'];
  const rows = AUDIT_LOGS.map((entry) => [
    entry.actor,
    entry.action,
    entry.record,
    entry.category,
    entry.timestamp,
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
  const downloadUrl = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8' })
  );
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = 'audit-log.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
};

const columns: DataTableColumn<AuditLogEntry>[] = [
  {
    key: 'actor',
    header: 'Performed By',
    className: 'min-w-56',
    render: (row) => (
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-xs font-bold text-primary">
          {row.initials}
        </div>
        <span className="whitespace-nowrap font-semibold text-slate-900">
          {row.actor}
        </span>
      </div>
    ),
  },
  {
    key: 'action',
    header: 'Action',
    className: 'min-w-64',
    render: (row) => (
      <span className="whitespace-nowrap font-semibold text-slate-900">
        {row.action}
      </span>
    ),
  },
  {
    key: 'record',
    header: 'Record',
    className: 'min-w-56',
    render: (row) => (
      <span className="whitespace-nowrap text-slate-600">{row.record}</span>
    ),
  },
  {
    key: 'category',
    header: 'Type',
    render: (row) => (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${CATEGORY_STYLES[row.category]}`}
      >
        {row.category}
      </span>
    ),
  },
  {
    key: 'timestamp',
    header: 'Timestamp',
    align: 'right',
    className: 'min-w-48',
    render: (row) => (
      <time className="whitespace-nowrap text-slate-600">{row.timestamp}</time>
    ),
  },
];

const AuditTrailPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Activity audit trail
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Every administrative action recorded on the platform.
          </p>
        </div>
        <button
          type="button"
          onClick={exportAuditLog}
          className="inline-flex w-fit items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <Download size={16} />
          Export log
        </button>
      </div>

      <DataTable
        data={AUDIT_LOGS}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search actor, action, or record..."
        searchFilter={(row, query) =>
          [row.actor, row.action, row.record].some((value) =>
            value.toLowerCase().includes(query)
          )
        }
        filters={AUDIT_FILTERS}
        pageSize={5}
      />
    </div>
  );
};

export default AuditTrailPage;
