import { useCallback, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Loader,
  LogOut,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTasks } from '../../context/TasksContext.jsx';
import { taskCounts } from '../../utils/taskUtils.js';
import Avatar from '../ui/Avatar.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'All Tasks', icon: ListTodo },
  { to: '/tasks?status=todo', label: 'Pending', icon: Clock, countKey: 'todo' },
  { to: '/tasks?status=in-progress', label: 'In Progress', icon: Loader, countKey: 'in-progress' },
  { to: '/tasks?status=done', label: 'Completed', icon: CheckCircle2, countKey: 'done' },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function isItemActive(item, location) {
  const [path, query] = item.to.split('?');
  if (location.pathname !== path) return false;
  if (!query) return true;
  const params = new URLSearchParams(location.search);
  const wanted = new URLSearchParams(query);
  return [...wanted.entries()].every(([k, v]) => params.get(k) === v);
}

export default function Sidebar({ mobileOpen = false, onCloseMobile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { tasks } = useTasks();
  const counts = taskCounts(tasks);

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('taskflow-sidebar-collapsed') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('taskflow-sidebar-collapsed', collapsed ? '1' : '0');
    } catch {
      // storage unavailable; collapse still works for this session
    }
  }, [collapsed]);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    onCloseMobile?.();
  }, [location.pathname, location.search]);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-4 pb-1 pt-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
          <FolderKanban className="h-5 w-5" aria-hidden="true" />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate font-display text-[17px] font-extrabold leading-tight text-slate-900 dark:text-white">
              TaskFlow
            </span>
            <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Get things done
            </span>
          </span>
        )}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Primary" className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-3 scrollbar-thin">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item, location);
          const count = item.to === '/tasks' ? counts.total : item.countKey ? counts[item.countKey] : null;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) => {
                const styles = isActive || active
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white';
                return `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${styles} ${collapsed ? 'justify-center px-2' : ''}`;
              }}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
              {!collapsed && typeof count === 'number' ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    active
                      ? 'bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-200'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-3 dark:border-slate-800">
        <div className={`flex items-center gap-3 rounded-xl px-2 py-2 ${collapsed ? 'justify-center px-0' : ''}`}>
          <Avatar name={user?.name} email={user?.email} size="md" />
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.name || 'User'}</p>
              <p className="truncate text-xs text-slate-400 dark:text-slate-500">{user?.email || ''}</p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="mt-2 hidden w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white lg:flex"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Collapse
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:flex ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {navContent}
      </aside>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-[80] lg:hidden ${mobileOpen ? '' : 'pointer-events-none'}`} aria-hidden={!mobileOpen}>
        <button
          type="button"
          aria-label="Close menu"
          tabIndex={mobileOpen ? 0 : -1}
          onClick={onCloseMobile}
          className={`absolute inset-0 bg-slate-950/50 backdrop-blur-[2px] transition-opacity duration-200 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-lift transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {navContent}
        </aside>
      </div>
    </>
  );
}
