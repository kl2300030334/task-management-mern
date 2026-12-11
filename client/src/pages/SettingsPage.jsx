import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Monitor, Moon, Sun } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Button from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, setTheme, isDark } = useTheme();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get('/auth/me');
        if (!cancelled && res.data.user) setProfile(res.data.user);
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.message || 'Could not refresh your profile');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const themeOptions = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile, appearance, and session.
        </p>
      </div>

      {/* Profile — refreshed from the existing GET /auth/me */}
      <section aria-label="Profile" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Profile</h2>
        {error ? (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        ) : null}
        {loading ? (
          <div className="mt-5 flex items-center gap-4" aria-label="Loading profile">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Avatar name={profile?.name} email={profile?.email} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold text-slate-900 dark:text-white">{profile?.name || 'User'}</p>
              <p className="truncate text-sm text-slate-500 dark:text-slate-400">{profile?.email || ''}</p>
            </div>
          </div>
        )}
      </section>

      {/* Appearance — persisted via ThemeContext */}
      <section aria-label="Appearance" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Appearance</h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          <Monitor className="h-4 w-4" aria-hidden="true" />
          Choose how TaskFlow looks. Your preference is saved on this device.
        </p>
        <div className="mt-4 grid max-w-sm grid-cols-2 gap-2" role="radiogroup" aria-label="Theme">
          {themeOptions.map(({ value, label, icon: Icon }) => {
            const selected = theme === value || (value === 'dark' && isDark) || (value === 'light' && !isDark);
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setTheme(value)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  selected
                    ? 'border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-500/30 dark:border-brand-400 dark:bg-brand-950/60 dark:text-brand-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Session */}
      <section aria-label="Session" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Session</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          You’re signed in on this device. Logging out clears your session token.
        </p>
        <Button variant="outlineDanger" leftIcon={LogOut} className="mt-4" onClick={handleLogout}>
          Log out
        </Button>
      </section>
    </div>
  );
}
