import { useMemo, useState } from 'react';
import {
  Archive,
  Building2,
  Clock3,
  Users,
} from 'lucide-react';
import DataTable, {
  type DataTableColumn,
} from '../../components/ui/DataTable';
import { StatsGrid, type StatItem } from '../../components/ui/StatsCard';
import StatusBadge from '../../components/ui/StatusBadge';

type AccountType = 'provider' | 'student';
type ArchiveState = 'archived' | 'recently-deleted';

interface ArchiveAccount {
  id: number;
  type: AccountType;
  name: string;
  email: string;
  state: ArchiveState;
  changedAt: string;
}

const ARCHIVE_ACCOUNTS: ArchiveAccount[] = [];

const ARCHIVE_STATE_LABELS: Record<ArchiveState, string> = {
  archived: 'Archived',
  'recently-deleted': 'Recently deleted',
};

const ARCHIVE_STATE_TONES: Record<ArchiveState, 'warning'> = {
  archived: 'warning',
  'recently-deleted': 'warning',
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

const ArchiveManagementPage = () => {
  const [archiveState, setArchiveState] =
    useState<ArchiveState>('archived');

  const counts = useMemo(
    () => ({
      archived: ARCHIVE_ACCOUNTS.filter((account) => account.state === 'archived')
        .length,
      recentlyDeleted: ARCHIVE_ACCOUNTS.filter(
        (account) => account.state === 'recently-deleted'
      ).length,
      providers: ARCHIVE_ACCOUNTS.filter(
        (account) => account.type === 'provider'
      ).length,
      students: ARCHIVE_ACCOUNTS.filter(
        (account) => account.type === 'student'
      ).length,
    }),
    []
  );

  const stats: StatItem[] = [
    {
      label: 'Archived accounts',
      value: counts.archived,
      sublabel: 'Providers and students',
      icon: Archive,
    },
    {
      label: 'Recently deleted',
      value: counts.recentlyDeleted,
      sublabel: 'Temporarily removed accounts',
      icon: Clock3,
    },
    {
      label: 'Provider accounts',
      value: counts.providers,
      sublabel: 'Archived or recently deleted',
      icon: Building2,
    },
    {
      label: 'Student accounts',
      value: counts.students,
      sublabel: 'Archived or recently deleted',
      icon: Users,
    },
  ];

  const selectedAccounts = ARCHIVE_ACCOUNTS.filter(
    (account) => account.state === archiveState
  );

  const columns: DataTableColumn<ArchiveAccount>[] = [
    {
      key: 'account',
      header: 'Account',
      render: (account) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">
            {account.name}
          </p>
          <p className="truncate text-xs text-slate-500">{account.email}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Account type',
      render: (account) => (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
          {account.type === 'provider' ? (
            <Building2 size={13} aria-hidden="true" />
          ) : (
            <Users size={13} aria-hidden="true" />
          )}
          {account.type === 'provider' ? 'Provider' : 'Student'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (account) => (
        <StatusBadge
          label={ARCHIVE_STATE_LABELS[account.state]}
          tone={ARCHIVE_STATE_TONES[account.state]}
        />
      ),
    },
    {
      key: 'changedAt',
      header: 'Date',
      render: (account) => (
        <span className="text-sm text-slate-600">
          {formatDate(account.changedAt)}
        </span>
      ),
    },
  ];

  const activeTabCount = (state: ArchiveState) =>
    ARCHIVE_ACCOUNTS.filter((account) => account.state === state).length;

  const emptyMessage =
    archiveState === 'archived'
      ? 'No archived accounts found.'
      : 'No recently deleted accounts found.';

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Archive
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review archived and deleted provider or student accounts.
        </p>
      </header>

      <StatsGrid items={stats} />

      <section aria-label="Archived accounts" className="space-y-4">
        <div
          role="group"
          aria-label="Filter by archive status"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              ['archived', 'Archived'],
              ['recently-deleted', 'Recently deleted'],
            ] as const
          ).map(([state, label]) => {
            const active = archiveState === state;
            return (
              <button
                key={state}
                type="button"
                aria-pressed={active}
                onClick={() => setArchiveState(state)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {activeTabCount(state)}
                </span>
              </button>
            );
          })}
        </div>

        <DataTable
          data={selectedAccounts}
          columns={columns}
          rowKey={(account) => `${account.type}-${account.id}`}
          searchPlaceholder="Search account name or email..."
          searchFilter={(account, query) =>
            [account.name, account.email].some((value) =>
              value.toLowerCase().includes(query)
            )
          }
          showFilterCount={false}
          emptyMessage={emptyMessage}
        />
      </section>
    </div>
  );
};

export default ArchiveManagementPage;
