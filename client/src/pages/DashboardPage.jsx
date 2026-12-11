import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTasks } from '../context/TasksContext.jsx';
import TaskCard from '../components/tasks/TaskCard.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import DeleteTaskDialog from '../components/tasks/DeleteTaskDialog.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { StatCardSkeleton, TaskListSkeleton } from '../components/ui/Skeleton.jsx';
import {
  completionPercent,
  formatDueDate,
  isOverdue,
  priorityLabel,
  recentTasks,
  statusLabel,
  taskCounts,
  upcomingDeadlines,
} from '../utils/taskUtils.js';

function StatCard({ icon: Icon, label, value, hint, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300',
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:shadow-lift dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone] || tones.brand}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {hint ? <span className="text-xs font-medium text-slate-400 dark:text-slate-500">{hint}</span> : null}
      </div>
      <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

function CompletionRing({ percent }) {
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="relative h-24 w-24 shrink-0" role="img" aria-label={`${percent}% of tasks completed`}>
      <svg viewBox="0 0 84 84" className="h-24 w-24 -rotate-90">
        <circle cx="42" cy="42" r={r} fill="none" strokeWidth="8" className="stroke-slate-200 dark:stroke-slate-800" />
        <circle
          cx="42"
          cy="42"
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-brand-600 transition-all duration-500 dark:stroke-brand-400"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-extrabold text-slate-900 dark:text-white">
        {percent}%
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { tasks, loading, error, refetch, updateTaskStatus, deleteTask, setTasks } = useTasks();
  const [createOpen, setCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const counts = taskCounts(tasks);
  const percent = completionPercent(tasks);
  const upcoming = upcomingDeadlines(tasks, 5);
  const recent = recentTasks(tasks, 5);
  const firstName = (user?.name || '').trim().split(/\s+/)[0] || 'there';

  const handleCreated = (task) => {
    setTasks((prev) => [task, ...prev.filter((t) => t._id !== task._id)]);
  };

  const handleSavedEdit = (task) => {
    setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    setEditTask(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {loading
              ? 'Loading your workspace…'
              : counts.total === 0
                ? 'Your workspace is empty — create your first task to get started.'
                : counts.overdue > 0
                  ? `You have ${counts.overdue} overdue ${counts.overdue === 1 ? 'task' : 'tasks'} to catch up on.`
                  : 'Here’s what’s happening with your tasks.'}
          </p>
        </div>
        <Button leftIcon={Plus} size="lg" onClick={() => setCreateOpen(true)}>
          Create Task
        </Button>
      </div>

      {error && !loading ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 dark:border-red-900/60 dark:bg-red-950/40" role="alert">
          <p className="flex items-center gap-2 text-sm font-medium text-red-700 dark:text-red-300">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            {error}
          </p>
          <Button variant="secondary" size="sm" leftIcon={RefreshCw} onClick={() => refetch().catch(() => {})}>
            Retry
          </Button>
        </div>
      ) : null}

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5" aria-label="Loading statistics">
          {Array.from({ length: 5 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <section aria-label="Task statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard icon={ClipboardList} label="Total Tasks" value={counts.total} tone="brand" />
          <StatCard icon={Clock} label="Pending" value={counts.todo} tone="slate" />
          <StatCard icon={Loader} label="In Progress" value={counts['in-progress']} tone="amber" />
          <StatCard icon={CheckCircle2} label="Completed" value={counts.done} tone="emerald" />
          <StatCard icon={AlertCircle} label="Overdue" value={counts.overdue} tone="red" />
        </section>
      )}

      {/* Progress */}
      {!loading && counts.total > 0 ? (
        <section aria-label="Completion progress" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <CompletionRing percent={percent} />
            <div className="w-full flex-1 space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-200">Overall progress</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{counts.done} of {counts.total} completed</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100" aria-label="Overall completion">
                  <div className="h-full rounded-full bg-brand-600 transition-all duration-500 dark:bg-brand-400" style={{ width: `${percent}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { label: 'Pending', value: counts.todo, total: counts.total },
                  { label: 'In Progress', value: counts['in-progress'], total: counts.total },
                  { label: 'Completed', value: counts.done, total: counts.total },
                ].map((row) => {
                  const pct = row.total ? Math.round((row.value / row.total) * 100) : 0;
                  return (
                    <div key={row.label} className="rounded-xl bg-slate-50 px-2 py-3 dark:bg-slate-800/60">
                      <p className="font-display text-lg font-bold text-slate-900 dark:text-white">{row.value}</p>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{row.label} · {pct}%</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Upcoming + Recent */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-label="Upcoming deadlines" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <CalendarClock className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
              Upcoming deadlines
            </h2>
            <Link to="/tasks" className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              <div className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            </div>
          ) : upcoming.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No upcoming deadlines"
              description="Tasks with due dates will appear here, overdue ones first."
              action={
                <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                  Create task
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcoming.map((task) => {
                const overdue = isOverdue(task);
                return (
                  <li key={task._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${overdue ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400' : 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300'}`}>
                      <CalendarClock className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{task.title}</p>
                      <p className={`text-xs ${overdue ? 'font-medium text-red-600 dark:text-red-400' : 'text-slate-400 dark:text-slate-500'}`}>
                        {formatDueDate(task.dueDate)} · {statusLabel(task.status)} · {priorityLabel(task.priority)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-label="Recent tasks" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <ClipboardList className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
              Recent tasks
            </h2>
            <Link to="/tasks" className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              View all
            </Link>
          </div>
          {loading ? (
            <TaskListSkeleton count={3} />
          ) : recent.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No tasks yet"
              description="Create your first task and it will show up here."
              action={
                <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                  Create your first task
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {recent.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  compact
                  onEdit={(t) => setEditTask(t)}
                  onDelete={(t) => setDeleteTarget(t)}
                  onStatusChange={(t, status) => updateTaskStatus(t._id, status).catch(() => {})}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <TaskModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={handleCreated} />
      <TaskModal open={Boolean(editTask)} onClose={() => setEditTask(null)} task={editTask} onSaved={handleSavedEdit} />
      <DeleteTaskDialog
        task={deleteTarget}
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        deleteTask={deleteTask}
        onDeleted={() => setDeleteTarget(null)}
      />
    </div>
  );
}
