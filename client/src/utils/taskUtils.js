// Shared task domain helpers. Backend values stay untouched:
// status: 'todo' | 'in-progress' | 'done', priority: 'low' | 'medium' | 'high'.

export const STATUS_OPTIONS = [
  { value: 'todo', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Completed' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const STATUS_LABELS = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label]));
export const PRIORITY_LABELS = Object.fromEntries(PRIORITY_OPTIONS.map((o) => [o.value, o.label]));

export function statusLabel(status) {
  return STATUS_LABELS[status] || status || 'Pending';
}

export function priorityLabel(priority) {
  return PRIORITY_LABELS[priority] || priority || 'Medium';
}

export function statusBadgeVariant(status) {
  switch (status) {
    case 'done':
      return 'emerald';
    case 'in-progress':
      return 'brand';
    default:
      return 'slate';
  }
}

export function priorityBadgeVariant(priority) {
  switch (priority) {
    case 'high':
      return 'red';
    case 'medium':
      return 'amber';
    default:
      return 'slate';
  }
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function isOverdue(task, now = new Date()) {
  if (!task?.dueDate || task.status === 'done') return false;
  return startOfDay(task.dueDate).getTime() < startOfDay(now).getTime();
}

export function isDueToday(task, now = new Date()) {
  if (!task?.dueDate || task.status === 'done') return false;
  return startOfDay(task.dueDate).getTime() === startOfDay(now).getTime();
}

export function formatDueDate(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function dueLabel(task, now = new Date()) {
  if (!task?.dueDate) return '';
  const due = startOfDay(task.dueDate).getTime();
  const today = startOfDay(now).getTime();
  const diffDays = Math.round((due - today) / 86400000);
  if (task.status === 'done') return diffDays < 0 ? 'Completed late' : 'Completed';
  if (diffDays < 0) return diffDays === -1 ? 'Overdue by 1 day' : `Overdue by ${Math.abs(diffDays)} days`;
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  return `Due in ${diffDays} days`;
}

export function taskCounts(tasks = []) {
  const counts = { total: tasks.length, todo: 0, pending: 0, 'in-progress': 0, done: 0, completed: 0, overdue: 0 };
  for (const t of tasks) {
    if (t.status === 'in-progress') counts['in-progress'] += 1;
    else if (t.status === 'done') counts.done += 1;
    else counts.todo += 1;
    if (isOverdue(t)) counts.overdue += 1;
  }
  counts.pending = counts.todo;
  counts.completed = counts.done;
  return counts;
}

export function completionPercent(tasks = []) {
  if (!tasks.length) return 0;
  const done = tasks.filter((t) => t.status === 'done').length;
  return Math.round((done / tasks.length) * 100);
}

export function matchesSearch(task, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return true;
  const haystack = `${task.title || ''} ${task.description || ''}`.toLowerCase();
  return haystack.includes(q);
}

export function sortTasks(tasks = [], sort = 'newest') {
  const list = [...tasks];
  const time = (v) => (v ? new Date(v).getTime() : Number.POSITIVE_INFINITY);
  switch (sort) {
    case 'due-date':
      return list.sort((a, b) => time(a.dueDate) - time(b.dueDate));
    case 'priority':
      return list.sort(
        (a, b) =>
          (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1) || time(a.dueDate) - time(b.dueDate)
      );
    case 'title':
      return list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    case 'newest':
    default:
      return list.sort((a, b) => time(b.createdAt) - time(a.createdAt));
  }
}

export function upcomingDeadlines(tasks = [], limit = 5) {
  return tasks
    .filter((t) => t.dueDate && t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, limit);
}

export function recentTasks(tasks = [], limit = 5) {
  return [...tasks]
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, limit);
}
