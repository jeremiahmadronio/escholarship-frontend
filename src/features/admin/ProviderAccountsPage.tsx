import { useState, type FormEvent } from 'react';
import { MoreVertical, PlusCircle, X } from 'lucide-react';
import DataTable, {
  type DataTableColumn,
  type DataTableFilter,
} from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import { PROVIDER_ACCOUNTS, type ProviderRow } from './providerData';

type ProviderForm = Pick<ProviderRow, 'name' | 'type' | 'rep' | 'email'>;

const EMPTY_FORM: ProviderForm = {
  name: '',
  type: 'Private Foundation',
  rep: '',
  email: '',
};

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

const ProviderAccountsPage = () => {
  const [providers, setProviders] = useState(() => [...PROVIDER_ACCOUNTS]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [form, setForm] = useState<ProviderForm>(EMPTY_FORM);

  const toggleProviderStatus = (provider: ProviderRow) => {
    setProviders((current) =>
      current.map((item) =>
        item.id === provider.id
          ? {
              ...item,
              status: item.status === 'Active' ? 'Disabled' : 'Active',
            }
          : item
      )
    );
  };

  const createProvider = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const initials = form.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('');

    setProviders((current) => [
      {
        ...form,
        id: `prov-${Date.now()}`,
        code: initials,
        programs: 0,
        date: new Intl.DateTimeFormat('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).format(new Date()),
        status: 'Active',
      },
      ...current,
    ]);
    setForm(EMPTY_FORM);
    setIsCreateOpen(false);
  };

  const columns: DataTableColumn<ProviderRow>[] = [
    {
      key: 'organization',
      header: 'Organization',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg border border-blue-100 bg-blue-50 text-primary font-bold text-xs flex items-center justify-center shrink-0">
            {row.code}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{row.name}</p>
            <p className="text-xs text-slate-500">{row.type}</p>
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
          <p className="text-xs text-slate-500">{row.email}</p>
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
      render: (row) => (
        <details className="relative inline-block text-left">
          <summary
            aria-label={`Actions for ${row.name}`}
            className="list-none cursor-pointer rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 [&::-webkit-details-marker]:hidden"
          >
            <MoreVertical size={17} />
          </summary>
          <div className="absolute right-0 z-10 mt-1 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
            <button
              type="button"
              onClick={() => toggleProviderStatus(row)}
              className="w-full rounded-md px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {row.status === 'Active' ? 'Disable account' : 'Activate account'}
            </button>
          </div>
        </details>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Provider accounts
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Create, review, and control scholarship organization access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
        >
          <PlusCircle size={16} />
          Create new provider
        </button>
      </div>

      <DataTable
        data={providers}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search organization, rep, or email..."
        searchFilter={(row, query) =>
          [row.name, row.rep, row.email].some((value) =>
            value.toLowerCase().includes(query)
          )
        }
        filters={PROVIDER_FILTERS}
        pageSize={5}
      />

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-provider-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="create-provider-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Create new provider
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add organization and representative details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={createProvider} className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Organization name
                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Organization type
                <select
                  value={form.type}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      type: event.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                >
                  <option>Private Foundation</option>
                  <option>Non-Profit Organization</option>
                  <option>Corporate Foundation</option>
                  <option>Government Partner / LGU</option>
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  Representative
                  <input
                    required
                    value={form.rep}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        rep: event.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Email
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        email: event.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  Create provider
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default ProviderAccountsPage;
