import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDownWideNarrow,
  Columns3,
  LayoutList,
  ListFilter,
  Plus,
  RefreshCw,
  Search,
  SearchX,
} from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';
import { useTasks } from '../context/TasksContext.jsx';
import TaskCard from '../components/tasks/TaskCard.jsx';
import KanbanBoard from '../components/tasks/KanbanBoard.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import DeleteTaskDialog from '../components/tasks/DeleteTaskDialog.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { TaskListSkeleton } from '../components/ui/Skeleton.jsx';
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  matchesSearch,
  sortTasks,
} from '../utils/taskUtils.js';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'due-date', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title A–Z' },
];

const selectClass =
  'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

export default function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();
  const { tasks, loading, error, refetch, updateTaskStatus, deleteTask, setTasks } = useTasks();

  const [priorityFilter, setPriorityFilter] = useState('');
  const [sort, setSort] = useState('newest');
  const [view, setView] = useState(() => {
    try {
      return window.localStorage.getItem('taskflow-tasks-view') === 'kanban' ? 'kanban' : 'list';
    } catch {
      return 'list';
    }
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const statusFilter = searchParams.get('status') || '';
  const query = searchParams.get('q') || '';

  const setStatusFilter = (value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set('status', value);
    else params.delete('status');
    setSearchParams(params, { replace: true });
  };

  const setQuery = (value) => {
    const params = new URLSearchParams(searchParams);
    if (value.trim()) params.set('q', value.trim());
    else params.delete('q');
    setSearchParams(params, { replace: true });
  };

  const changeView = (next) => {
    setView(next);
    try {
      window.localStorage.setItem('taskflow-tasks-view', next);
    } catch {
      // view still applies for this session
    }
  };

  const visibleTasks = useMemo(() => {
    let list = tasks;
    if (statusFilter) list = list.filter((t) => t.status === statusFilter);
    if (priorityFilter) list = list.filter((t) => t.priority === priorityFilter);
    if (query) list = list.filter((t) => matchesSearch(t, query));
    return sortTasks(list, sort);
  }, [tasks, statusFilter, priorityFilter, query, sort]);

  const handleStatusChange = async (task, status) => {
    if (task.status === status) return;
    try {
      await updateTaskStatus(task._id, status);
      toast?.success?.(`Moved to ${STATUS_OPTIONS.find((o) => o.value === status)?.label || status}`);
    } catch (err) {
      toast?.error?.(err?.response?.data?.message || 'Failed to update task status');
    }
  };

  const handleDropTask = async (id, status) => {
    const task = tasks.find((t) => t._id === id);
    if (!task || task.status === status) return;
    await handleStatusChange(task, status);
  };

  const handleCreated = (task) => {
    setTasks((prev) => [task, ...prev.filter((t) => t._id !== task._id)]);
  };

  const handleSavedEdit = (task) => {
    setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    setEditTask(null);
  };

  const hasFilters = Boolean(statusFilter || priorityFilter || query);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            All Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {loading ? 'Loading…' : `${visibleTasks.length} of ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}
          </p>
        </div>
        <Button leftIcon={Plus} size="lg" onClick={() => setCreateOpen(true)}>
          Create Task
        </Button>
      </div>

      {error && !loading ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 dark:border-red-900/60 dark:bg-red-950/40" role="alert">
          <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>
          <Button variant="secondary" size="sm" leftIcon={RefreshCw} onClick={() => refetch().catch(() => {})}>
            Retry
          </Button>
        </div>
      ) : null}

      {/* Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title or description…"
              aria-label="Search tasks"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ListFilter className="h-4 w-4" aria-hidden="true" /> Status
              <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
                <option value="">All statuses</option>
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              Priority
              <select aria-label="Filter by priority" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className={selectClass}>
                <option value="">All priorities</option>
                {PRIORITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ArrowDownWideNarrow className="h-4 w-4" aria-hidden="true" /> Sort
              <select aria-label="Sort tasks" value={sort} onChange={(e) => setSort(e.target.value)} className={selectClass}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>

            <div className="ml-auto flex items-center rounded-lg border border-slate-300 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800" role="tablist" aria-label="View mode">
              <button
                type="button"
                role="tab"
                aria-selected={view === 'list'}
                onClick={() => changeView('list')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${view === 'list' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'}`}
              >
                <LayoutList className="h-4 w-4" aria-hidden="true" /> List
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === 'kanban'}
                onClick={() => changeView('kanban')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${view === 'kanban' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'}`}
              >
                <Columns3 className="h-4 w-4" aria-hidden="true" /> Kanban
              </button>
            </div>
          </div>
        </div>

        {statusFilter ? (
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Showing <strong className="text-slate-800 dark:text-slate-100">{STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label || statusFilter}</strong> tasks
              {' '}(from sidebar filter)
            </span>
            <button type="button" onClick={() => setStatusFilter('')} className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Clear
            </button>
          </div>
        ) : null}
      </div>

      {/* Body */}
      {loading ? (
        <TaskListSkeleton count={5} />
      ) : visibleTasks.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="No tasks match your filters"
            description="Try a different search term or clear the filters."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setStatusFilter('');
                  setPriorityFilter('');
                  setQuery('');
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={LayoutList}
            title="No tasks yet"
            description="Create your first task to start organizing your work."
            action={
              <Button leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                Create your first task
              </Button>
            }
          />
        )
      ) : view === 'kanban' ? (
        <KanbanBoard
          tasks={visibleTasks}
          onEdit={(t) => setEditTask(t)}
          onDelete={(t) => setDeleteTarget(t)}
          onStatusChange={handleStatusChange}
          onDropTask={handleDropTask}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={(t) => setEditTask(t)}
              onDelete={(t) => setDeleteTarget(t)}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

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
