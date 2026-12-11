
import { CalendarClock, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './Badges.jsx';
import Tooltip from '../ui/Tooltip.jsx';
import { STATUS_OPTIONS, dueLabel, formatDueDate, isOverdue } from '../../utils/taskUtils.js';

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  draggable = false,
  onDragStart,
  onDragEnd,
  compact = false,
}) {
  const overdue = isOverdue(task);
  const dueText = task.dueDate ? `${formatDueDate(task.dueDate)} · ${dueLabel(task)}` : '';

  return (
    <article
      draggable={draggable}
      onDragStart={onDragStart ? (e) => onDragStart(e, task) : undefined}
      onDragEnd={onDragEnd}
      data-task-id={task._id}
      className={`group rounded-xl border bg-white p-4 shadow-soft transition hover:shadow-lift dark:bg-slate-900 ${
        overdue
          ? 'border-red-300 dark:border-red-800'
          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
      } ${draggable ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 flex-1 text-[15px] font-semibold leading-snug text-slate-900 dark:text-white">
          <span className="line-clamp-2">{task.title}</span>
        </h3>
        <div className="flex shrink-0 items-center gap-1">
          {onEdit ? (
            <Tooltip label="Edit task">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit ${task.title}`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            </Tooltip>
          ) : null}
          {onDelete ? (
            <Tooltip label="Delete task">
              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label={`Delete ${task.title}`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </Tooltip>
          ) : null}
        </div>
      </div>

      {!compact && task.description ? (
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {task.description}
        </p>
      ) : null}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
        {overdue ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
            <CalendarClock className="h-3 w-3" aria-hidden="true" />
            Overdue
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <p
          className={`flex items-center gap-1.5 text-xs ${
            overdue ? 'font-medium text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {task.dueDate ? dueText : 'No deadline'}
        </p>

        {onStatusChange ? (
          <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="sr-only">Move {task.title} to status</span>
            <select
              aria-label={`Move ${task.title} to status`}
              value={task.status}
              onChange={(e) => onStatusChange(task, e.target.value)}
              className="h-7 rounded-md border border-slate-200 bg-white px-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    </article>
  );
}
