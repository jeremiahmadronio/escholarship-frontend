import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Settings, X } from 'lucide-react';
import Logo from '../components/ui/Logo';
import { ROLE_PORTAL_CONFIG } from '../config/navigation.config';
import { useAuth } from '../hooks/useAuth';
import type { Role } from '../types';

interface SidebarProps {
  role: Role;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const Sidebar = ({ role, mobileOpen, onCloseMobile }: SidebarProps) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const config = ROLE_PORTAL_CONFIG[role];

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
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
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
          <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
            {config.defaultUser.initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {user?.email || config.defaultUser.name}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {config.defaultUser.sublabel}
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
