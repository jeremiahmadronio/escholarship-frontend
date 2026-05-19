import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Settings, X } from 'lucide-react';
import Logo from '../components/ui/Logo';
import { API_BASE_URL } from '../config/constants';
import { ROLE_PORTAL_CONFIG } from '../config/navigation.config';
import {
  adminSettingsApi,
  type AdminProfileData,
} from '../config/api/adminSettings.api';
import { useAuth } from '../hooks/useAuth';
import type { Role } from '../types';

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const ADMIN_PROFILE_UPDATED_EVENT = 'escholar:admin-profile-updated';

interface SidebarProps {
  role: Role;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const Sidebar = ({ role, mobileOpen, onCloseMobile }: SidebarProps) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const config = ROLE_PORTAL_CONFIG[role];
  const [adminProfile, setAdminProfile] = useState<AdminProfileData | null>(null);
  const [photoVersion, setPhotoVersion] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    if (role !== 'ADMIN') return;

    let active = true;
    const loadAdminProfile = async () => {
      try {
        const res = await adminSettingsApi.getProfile();
        if (active && res.data) {
          setAdminProfile(res.data);
          setPhotoFailed(false);
        }
      } catch {
        // Keep fallback display if profile fetch fails
      }
    };
    void loadAdminProfile();

    const handleUpdated = (event: Event) => {
      const custom = event as CustomEvent<AdminProfileData | undefined>;
      if (custom.detail) {
        setAdminProfile(custom.detail);
        setPhotoFailed(false);
        setPhotoVersion((v) => v + 1);
      } else {
        void loadAdminProfile();
      }
    };

    window.addEventListener(ADMIN_PROFILE_UPDATED_EVENT, handleUpdated);
    return () => {
      active = false;
      window.removeEventListener(ADMIN_PROFILE_UPDATED_EVENT, handleUpdated);
    };
  }, [role]);

  const handleLogout = async () => {
    await logout();
    onCloseMobile();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const adminInitials = (() => {
    const first = adminProfile?.firstName?.trim()[0] ?? '';
    const last = adminProfile?.lastName?.trim()[0] ?? '';
    if (first || last) return `${first}${last}`.toUpperCase();
    const handle =
      adminProfile?.username?.trim() ||
      user?.email?.split('@')[0]?.trim() ||
      '';
    return handle.length >= 2
      ? handle.slice(0, 2).toUpperCase()
      : config.defaultUser.initials;
  })();

  const adminPhotoSrc =
    role === 'ADMIN' && adminProfile?.photoUrl && !photoFailed
      ? `${adminProfile.photoUrl.startsWith('/') ? `${API_ORIGIN}${adminProfile.photoUrl}` : adminProfile.photoUrl}?v=${photoVersion}`
      : null;

  const displayInitials =
    role === 'ADMIN' ? adminInitials : config.defaultUser.initials;
  const displayName =
    role === 'ADMIN'
      ? 'System Admin'
      : user?.email || config.defaultUser.name;
  const displaySublabel =
    role === 'ADMIN'
      ? adminProfile?.username?.trim()
        ? `@${adminProfile.username.trim()}`
        : user?.email || 'Administrator'
      : config.defaultUser.sublabel;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[252px]">
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <Logo
            size="normal"
            onClick={() => {
              onCloseMobile();
              navigate(config.homePath);
            }}
          />
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-1.5">
            {config.subtitle}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
        {config.sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const hasChildNavItem = config.sections.some((s) =>
                  s.items.some((other) => other.path.startsWith(`${item.path}/`))
                );
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={hasChildNavItem}
                    onClick={onCloseMobile}
                    className={navLinkClass}
                  >
                    <Icon size={17} className="shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer: User Info + Settings + Logout */}
      <div className="p-3.5 border-t border-slate-200 space-y-1.5">
        <div className="flex items-center gap-3 px-2 py-2 mb-1">
          {adminPhotoSrc ? (
            <img
              src={adminPhotoSrc}
              alt={displayName}
              onError={() => setPhotoFailed(true)}
              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
              {displayInitials}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {displayName}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {displaySublabel}
            </p>
          </div>
        </div>

        <NavLink
          to={config.settingsPath}
          onClick={onCloseMobile}
          className={navLinkClass}
        >
          <Settings size={16} className="shrink-0" />
          <span>Account Settings</span>
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut size={16} className="shrink-0" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
