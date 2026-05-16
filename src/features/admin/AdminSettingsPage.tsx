import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  KeyRound,
  Monitor,
  ShieldCheck,
  Smartphone,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

type SettingsTab = 'profile' | 'security' | 'sessions';

const inputClass =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15';

const tabs: { id: SettingsTab; label: string; icon: typeof UserRound }[] = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'sessions', label: 'Sessions', icon: Monitor },
];

const AdminSettingsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [designation, setDesignation] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [bio, setBio] = useState('');
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [notice, setNotice] = useState('');

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice('Profile saving will be available when settings are connected.');
  };

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice('Password updates will be available when settings are connected.');
  };

  const renderField = ({
    id,
    label,
    value,
    onChange,
    placeholder,
    required = false,
    type = 'text',
    readOnly = false,
  }: {
    id: string;
    label: string;
    value: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    type?: string;
    readOnly?: boolean;
  }) => (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-slate-800"
      >
        {label}
        {required && (
          <span className="ml-1 text-rose-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        readOnly={readOnly}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange?.(event.target.value)}
        className={`${inputClass} ${
          readOnly ? 'bg-slate-50 text-slate-500' : ''
        }`}
      />
    </div>
  );

  const renderPasswordField = (
    id: keyof typeof showPasswords,
    label: string,
    value: string,
    onChange: (value: string) => void
  ) => (
    <div className="min-w-0">
      <label
        htmlFor={`password-${id}`}
        className="mb-2 block text-sm font-semibold text-slate-800"
      >
        {label}
        <span className="ml-1 text-rose-600" aria-hidden="true">
          *
        </span>
      </label>
      <div className="relative">
        <input
          id={`password-${id}`}
          type={showPasswords[id] ? 'text' : 'password'}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} pr-11`}
        />
        <button
          type="button"
          onClick={() =>
            setShowPasswords((current) => ({
              ...current,
              [id]: !current[id],
            }))
          }
          aria-label={showPasswords[id] ? `Hide ${label}` : `Show ${label}`}
          className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {showPasswords[id] ? (
            <EyeOff size={17} aria-hidden="true" />
          ) : (
            <Eye size={17} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );

  const profileContent: ReactNode = (
    <form onSubmit={handleProfileSubmit} className="space-y-7">
      <div className="flex items-center gap-4 border-b border-slate-200 pb-6">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
          AD
          <button
            type="button"
            disabled
            aria-label="Change profile photo (coming soon)"
            title="Photo updates will be available later"
            className="absolute -bottom-0.5 -right-0.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-white text-primary shadow-sm disabled:cursor-not-allowed"
          >
            <Camera size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-slate-900">
            {firstName || lastName
              ? `${firstName} ${lastName}`.trim()
              : 'Administrator profile'}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            System Administrator · eScholar National Administration
          </p>
          <p className="mt-0.5 break-all text-sm text-slate-500">
            {user?.email ?? 'Administrator email'}
          </p>
        </div>
      </div>

      <section aria-labelledby="admin-profile-heading">
        <h3
          id="admin-profile-heading"
          className="text-lg font-bold text-slate-900"
        >
          Administrator Profile
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Your name and contact details as the authorized user.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
          {renderField({
            id: 'admin-first-name',
            label: 'First Name',
            value: firstName,
            onChange: setFirstName,
            placeholder: 'Enter first name',
            required: true,
          })}
          {renderField({
            id: 'admin-last-name',
            label: 'Last Name',
            value: lastName,
            onChange: setLastName,
            placeholder: 'Enter last name',
            required: true,
          })}
          {renderField({
            id: 'admin-designation',
            label: 'Designation / Title',
            value: designation,
            onChange: setDesignation,
            placeholder: 'e.g. System Administrator',
            required: true,
          })}
          {renderField({
            id: 'admin-email',
            label: 'Email Address',
            value: user?.email ?? '',
            type: 'email',
            readOnly: true,
            required: true,
          })}
          {renderField({
            id: 'admin-contact-number',
            label: 'Contact Number',
            value: contactNumber,
            onChange: setContactNumber,
            placeholder: '+63 9XX XXX XXXX',
            type: 'tel',
          })}
          <div className="min-w-0">
            <label
              htmlFor="admin-bio"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Bio <span className="text-xs font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="admin-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Add a short professional bio"
              rows={2}
              className="min-h-11 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="governance-heading"
        className="border-t border-slate-200 pt-6"
      >
        <h3
          id="governance-heading"
          className="text-lg font-bold text-slate-900"
        >
          System Governance Details
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Administrative access information for this account.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Access role
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              System Administrator
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Organization
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              eScholar National Administration
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Profile changes are preview-only and are not saved yet.
        </p>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          Save profile changes
        </button>
      </div>
    </form>
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const securityContent: ReactNode = (
    <div className="space-y-6">
      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary">
            <KeyRound size={20} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
            <p className="mt-1 text-sm text-slate-500">
              Use at least 8 characters with mixed letters, numbers, and symbols.
            </p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
          {renderPasswordField(
            'current',
            'Current Password',
            currentPassword,
            setCurrentPassword
          )}
          {renderPasswordField('next', 'New Password', newPassword, setNewPassword)}
          {renderPasswordField(
            'confirm',
            'Confirm New Password',
            confirmPassword,
            setConfirmPassword
          )}
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Password changes are a UI preview and are not saved yet.
          </p>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <KeyRound size={16} aria-hidden="true" />
            Update Password
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary">
            <Smartphone size={20} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Two-Factor Authentication
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add an extra layer of security by requiring a one-time SMS code at login.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <p className="text-sm font-bold text-slate-900">
              SMS Two-Factor Authentication
            </p>
            <p className="mt-1 text-sm text-slate-600">
              You will receive a 6-digit code by SMS when signing in from a new device.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={twoFactorEnabled}
            onClick={() => setTwoFactorEnabled((enabled) => !enabled)}
            className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
              twoFactorEnabled ? 'bg-primary' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${
                twoFactorEnabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
            <span className="sr-only">
              {twoFactorEnabled ? 'Disable SMS two-factor authentication' : 'Enable SMS two-factor authentication'}
            </span>
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Security controls are preview-only and are not saved yet.
        </p>
      </section>
    </div>
  );

  const sessionsContent: ReactNode = (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary">
          <Monitor size={20} aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Active Sessions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review devices that are signed in to your administrator account.
          </p>
        </div>
      </div>
      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
        <Monitor
          size={25}
          className="mx-auto text-slate-400"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-semibold text-slate-700">
          Session management is coming soon
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Your active device and sign-in history will appear here.
        </p>
      </div>
    </section>
  );

  const content: Record<SettingsTab, ReactNode> = {
    profile: profileContent,
    security: securityContent,
    sessions: sessionsContent,
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your administrator profile and account security.
        </p>
      </header>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800"
        >
          {notice}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div
          role="tablist"
          aria-label="Account settings"
          className="flex gap-1 overflow-x-auto border-b border-slate-200 px-3 py-2"
        >
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                id={`settings-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`settings-panel-${id}`}
                onClick={() => setActiveTab(id)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        <div
          id={`settings-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`settings-tab-${activeTab}`}
          tabIndex={0}
          className="p-5 outline-none sm:p-7"
        >
          {content[activeTab]}
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
