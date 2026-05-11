import { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import DataTable, {
  type DataTableColumn,
  type DataTableFilter,
} from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';

type LoginMethod = 'Manual Login' | 'Continue with Google';
type UserStatus = 'Active' | 'Suspended';

interface UserRow {
  id: string;
  initials: string;
  name: string;
  email: string;
  loginMethod: LoginMethod;
  registrationDate: string;
  lastActive: string;
  status: UserStatus;
}

const INITIAL_USERS: UserRow[] = [
  {
    id: 'user-1',
    initials: 'AR',
    name: 'Alyssa Ramos',
    email: 'alyssa.ramos@email.com',
    loginMethod: 'Manual Login',
    registrationDate: 'May 27, 2026',
    lastActive: '2 hours ago',
    status: 'Active',
  },
  {
    id: 'user-2',
    initials: 'JDC',
    name: 'Janelle Dela Cruz',
    email: 'janelle.dc@email.com',
    loginMethod: 'Continue with Google',
    registrationDate: 'May 22, 2026',
    lastActive: '6 days ago',
    status: 'Suspended',
  },
  {
    id: 'user-3',
    initials: 'KB',
    name: 'Kian Bautista',
    email: 'kian.bautista@email.com',
    loginMethod: 'Manual Login',
    registrationDate: 'May 15, 2026',
    lastActive: 'Today',
    status: 'Active',
  },
  {
    id: 'user-4',
    initials: 'MS',
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    loginMethod: 'Continue with Google',
    registrationDate: 'May 12, 2026',
    lastActive: 'Yesterday',
    status: 'Active',
  },
  {
    id: 'user-5',
    initials: 'PM',
    name: 'Paolo Mendoza',
    email: 'paolo.mendoza@email.com',
    loginMethod: 'Manual Login',
    registrationDate: 'May 10, 2026',
    lastActive: '3 days ago',
    status: 'Active',
  },
];

const LOGIN_METHOD_FILTERS: DataTableFilter<UserRow>[] = [
  { key: 'all', label: 'All Methods' },
  {
    key: 'manual',
    label: 'Manual Login',
    predicate: (row) => row.loginMethod === 'Manual Login',
  },
  {
    key: 'google',
    label: 'Continue with Google',
    predicate: (row) => row.loginMethod === 'Continue with Google',
  },
];

const UserAccountsPage = () => {
  const [users, setUsers] = useState(INITIAL_USERS);

  const toggleUserStatus = (user: UserRow) => {
    setUsers((current) =>
      current.map((item) =>
        item.id === user.id
          ? {
              ...item,
              status: item.status === 'Active' ? 'Suspended' : 'Active',
            }
          : item
      )
    );
  };

  const columns: DataTableColumn<UserRow>[] = [
    {
      key: 'user',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700">
            {row.initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{row.name}</p>
            <p className="text-xs text-slate-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'loginMethod',
      header: 'Login Method',
      render: (row) => (
        <span className="whitespace-nowrap text-sm font-medium text-slate-700">
          {row.loginMethod}
        </span>
      ),
    },
    {
      key: 'registrationDate',
      header: 'Registration Date',
      render: (row) => (
        <span className="whitespace-nowrap text-slate-600">
          {row.registrationDate}
        </span>
      ),
    },
    {
      key: 'lastActive',
      header: 'Last Active',
      render: (row) => (
        <span className="whitespace-nowrap text-slate-600">
          {row.lastActive}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status}
          tone={row.status === 'Active' ? 'success' : 'danger'}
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
              onClick={() => toggleUserStatus(row)}
              className="w-full rounded-md px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {row.status === 'Active' ? 'Suspend account' : 'Restore account'}
            </button>
          </div>
        </details>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          All user accounts
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Review student accounts, sign-in methods, activity, and platform access.
        </p>
      </div>

      <DataTable
        data={users}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search name or email..."
        searchFilter={(row, query) =>
          [row.name, row.email].some((value) =>
            value.toLowerCase().includes(query)
          )
        }
        filters={LOGIN_METHOD_FILTERS}
        filterVariant="select"
        filterLabel="Sign-in:"
        showFilterCount={false}
        pageSize={6}
      />
    </div>
  );
};

export default UserAccountsPage;
