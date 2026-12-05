import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  BookOpen,
  Users,
  UserCog,
  Terminal,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  Plus,
  User as UserIcon,
} from 'lucide-react';
import { AiSamratLogo } from './AiSamratLogo';
import { useCurrentUser } from './ProtectedRoute';
import { api } from '../lib/api';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user } = useCurrentUser();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('sidebarCollapsed') === 'true';
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('sidebarCollapsed', String(next));
      return next;
    });
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    } finally {
      window.location.href = '/login';
    }
  };

  const isAdminOrManager = user?.is_admin || user?.is_manager || user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const isAdmin = Boolean(user?.is_admin || user?.role === 'ADMIN' || user?.role === 'admin' || user?.is_superuser);

  const handleOpenNewProject = () => {
    if (location.pathname === '/' || location.pathname === '/dashboard') {
      window.dispatchEvent(new CustomEvent('open-new-project-modal'));
    } else {
      window.location.href = '/?new=1';
    }
  };

  const navLinks = [
    { to: '/', label: 'Dashboard', icon: FolderKanban },
    { to: '/diary', label: 'Diary', icon: BookOpen },
    { to: '/team', label: 'Team Directory', icon: Users },
    ...(isAdminOrManager ? [{ to: '/team-management', label: 'Team Management', icon: UserCog }] : []),
    ...(isAdmin ? [{ to: '/logs', label: 'System Logs', icon: Terminal }] : []),
  ];

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-slate-50 dark:bg-slate-950 flex flex-col select-none md:select-auto">
      {/* Constant Desktop Top Bar (Never Collapses) */}
      <header className="hidden md:flex h-12 shrink-0 bg-[#0B1F5C] text-white border-b border-[#1565C0]/40 px-3 pr-5 items-center justify-between select-none">
        {/* Top-Left Brand Header */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Menu className="w-4 h-4" />
          </button>
          <AiSamratLogo showText className="w-7 h-7" />
        </div>

        {/* Top-Right Actions */}
        <div className="flex items-center gap-2 shrink-0 relative">
          {isAdminOrManager && (
            <button
              type="button"
              onClick={handleOpenNewProject}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-white bg-[#1565C0] hover:bg-blue-600 ring-1 ring-white/20 shadow-sm transition-colors cursor-pointer"
              title="Create a new project"
            >
              <Plus className="w-3 h-3" />
              <span>New Project</span>
            </button>
          )}

          {/* Profile Icon */}
          <button
            type="button"
            onClick={() => setProfileMenuOpen(prev => !prev)}
            className="w-7 h-7 rounded-full bg-[#1565C0] hover:bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center ring-1 ring-white/25 shadow-sm transition-colors cursor-pointer shrink-0"
            title={`${user?.name || user?.username || 'Profile'} (${user?.role_label || user?.role || ''})`}
            aria-label="User profile"
          >
            {user?.initials || 'US'}
          </button>

          {profileMenuOpen && (
            <div className="absolute right-0 top-11 w-56 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-lg border border-slate-200 dark:border-slate-700 p-3 z-50 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#1565C0] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {user?.initials || 'US'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold truncate">{user?.name || user?.username}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate capitalize">
                    {user?.role_label || user?.role}
                  </div>
                </div>
              </div>
              {!isAdminOrManager && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#1565C0] hover:bg-blue-700 transition cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Mobile Header with Top-Right Controls */}
      <div className="md:hidden bg-[#0B1F5C] text-white px-4 py-3 flex items-center justify-between border-b border-[#1565C0]/40 shrink-0 z-20">
        <AiSamratLogo showText className="w-8 h-8" />
        <div className="flex items-center gap-2">
          {isAdminOrManager && (
            <button
              type="button"
              onClick={handleOpenNewProject}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white bg-brand-royal hover:bg-blue-700 shadow-sm cursor-pointer"
              title="Create a new project"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">New Project</span>
            </button>
          )}
          <button
            onClick={toggleDarkMode}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-200" />}
          </button>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-rose-300 hover:text-white hover:bg-rose-600/30"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0B1F5C] border-b border-[#1565C0]/40 p-4 space-y-2 shrink-0">
          {navLinks.map(link => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold ${isActive ? 'bg-[#1565C0] text-white' : 'text-slate-300'
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}

      {/* Body Row: Collapsible Sidebar + Main Content */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Sidebar for Desktop */}
        <aside
          className={`hidden md:flex flex-col ${sidebarCollapsed ? 'w-14' : 'w-56'} bg-[#0B1F5C] text-white shrink-0 border-r border-[#1565C0]/40 h-full overflow-y-auto custom-scrollbar select-none transition-all duration-200`}
        >
          {/* Navigation Links */}
          <nav className={`flex-1 ${sidebarCollapsed ? 'px-1.5' : 'px-2.5'} py-2 space-y-1`}>
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  title={sidebarCollapsed ? link.label : undefined}
                  className={`flex items-center ${sidebarCollapsed ? 'justify-center p-2' : 'gap-2.5 px-3 py-2'} rounded-lg text-xs font-semibold transition-all ${isActive
                    ? 'bg-[#1565C0] text-white shadow-sm ring-1 ring-white/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {!sidebarCollapsed && <span>{link.label}</span>}
                </NavLink>
              );
            })}
          </nav>

          {/* Sidebar Footer: User Profile, Theme Toggle & Log Out */}
          <div className={`${sidebarCollapsed ? 'p-1.5' : 'p-2.5'} mt-auto border-t border-white/10 space-y-1`}>
            {/* User mini profile card */}
            <div
              className={`${sidebarCollapsed ? 'p-1.5 flex justify-center' : 'p-2'} mb-1 rounded-lg bg-white/5 border border-white/10`}
              title={sidebarCollapsed ? `${user?.name || user?.username} (${user?.role_label || user?.role})` : undefined}
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#1565C0] text-white text-[10px] font-bold flex items-center justify-center shrink-0 shadow-inner">
                  {user?.initials || 'US'}
                </div>
                {!sidebarCollapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold truncate text-white leading-tight">{user?.name || user?.username}</div>
                    <div className="text-[9px] text-sky-200/80 truncate capitalize leading-tight">
                      {user?.role_label || user?.role}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center p-2' : 'gap-2.5 px-3 py-2'} rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer`}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  {!sidebarCollapsed && <span>Light Mode</span>}
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-400 shrink-0" />
                  {!sidebarCollapsed && <span>Dark Mode</span>}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center p-2' : 'gap-2.5 px-3 py-2'} rounded-lg text-xs font-semibold text-rose-300 hover:text-white hover:bg-rose-600/80 bg-rose-500/10 border border-rose-400/20 transition-all cursor-pointer`}
              title="Log out of your account"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Log Out</span>}
            </button>
          </div>
        </aside>

        {/* Page Content */}
        <main className="flex-1 min-w-0 overflow-y-auto custom-scrollbar overscroll-contain">
          {children}
        </main>
      </div>
    </div>
  );
};
