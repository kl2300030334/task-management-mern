import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, FolderKanban, Lock, Mail, ShieldCheck, Sparkles, Target } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';

function validate(email, password) {
  const errors = {};
  if (!email.trim()) errors.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  return errors;
}

function AuthBrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-brand-950 text-white lg:flex lg:w-[52%] xl:w-[46%]">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-600/30 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-brand-400/20 blur-3xl" aria-hidden="true" />
      <div className="relative flex w-full flex-col justify-between p-12 xl:p-16">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-700 shadow-sm">
            <FolderKanban className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">TaskFlow</span>
        </div>

        <div className="max-w-md">
          <h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Plan less.
            <br />
            <span className="text-brand-300">Get more done.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-brand-100/80">
            A calm, focused workspace for your tasks — organize priorities, track deadlines, and
            see progress at a glance.
          </p>
          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Target className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <strong className="font-semibold">Clear priorities</strong>
                <span className="block text-brand-100/70">Know what needs attention first, every morning.</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <strong className="font-semibold">Board &amp; list views</strong>
                <span className="block text-brand-100/70">Move tasks between Pending, In Progress, and Completed.</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <strong className="font-semibold">Private by design</strong>
                <span className="block text-brand-100/70">Your tasks are only visible to you, protected by JWT auth.</span>
              </span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-brand-200/50">TaskFlow — built for focused teams and individuals.</p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validation = validate(email, password);
    setFieldErrors(validation);
    if (Object.keys(validation).length) return;

    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email: email.trim(), password });
      authLogin(res.data.user, res.data.token);
      toast?.success?.('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950">
      <AuthBrandPanel />
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <FolderKanban className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">TaskFlow</span>
          </div>

          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign in to continue to your workspace.
          </p>

          {error ? (
            <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <Input
              id="email"
              label="Email"
              type="email"
              icon={Mail}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              error={fieldErrors.email}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
            <Input
              id="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              icon={Lock}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
              error={fieldErrors.password}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="rounded-md p-2 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" aria-hidden="true" /> : <Eye className="h-4.5 w-4.5" aria-hidden="true" />}
                </button>
              }
            />
            <Button type="submit" size="lg" className="w-full" loading={loading}>
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Don’t have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export { AuthBrandPanel };
