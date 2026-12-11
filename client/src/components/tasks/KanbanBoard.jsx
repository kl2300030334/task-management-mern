import { useState } from 'react';
import { CheckCircle2, Clock, Inbox, Loader } from 'lucide-react';
import TaskCard from './TaskCard.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import { taskCounts } from '../../utils/taskUtils.js';

export const KANBAN_COLUMNS = [
  { status: 'todo', label: 'Pending', icon: Clock },
  { status: 'in-progress', label: 'In Progress', icon: Loader },
  { status: 'done', label: 'Completed', icon: CheckCircle2 },
];

export function KanbanColumn({
  column,
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onDropTask,
  draggedId,
  setDraggedId,
}) {
  const [isOver, setIsOver] = useState(false);
  const Icon = column.icon;
  const columnTasks = tasks.filter((t) => t.status === column.status);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsOver(true);
  };

  const handleDragLeave = () => setIsOver(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsOver(false);
    const id = draggedId || e.dataTransfer.getData('text/plain');
    if (id) onDropTask?.(id, column.status);
  };

  return (
    <section
      aria-label={`${column.label} column`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex min-h-[280px] flex-col rounded-2xl border bg-slate-50/70 p-3 transition dark:bg-slate-900/50 ${
        isOver
          ? 'border-brand-400 ring-2 ring-brand-500/30 dark:border-brand-500'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <header className="mb-3 flex items-center gap-2 px-1">
        <Icon className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{column.label}</h3>
        <span className="ml-auto rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {columnTasks.length}
        </span>
      </header>

      <div className="flex-1 space-y-3">
        {columnTasks.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={`No ${column.label.toLowerCase()} tasks`}
            description="Drop a card here or create a new task."
            className="border-0 bg-transparent py-8 dark:bg-transparent"
          />
        ) : (
          columnTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              compact
              draggable
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
              onDragStart={(e, t) => {
                e.dataTransfer.setData('text/plain', t._id);
                e.dataTransfer.effectAllowed = 'move';
                setDraggedId?.(t._id);
              }}
              onDragEnd={() => setDraggedId?.(null)}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default function KanbanBoard({ tasks, onEdit, onDelete, onStatusChange, onDropTask }) {
  const [draggedId, setDraggedId] = useState(null);
  const counts = taskCounts(tasks);

  return (
    <div>
      <p className="sr-only" aria-live="polite">
        {counts.total} tasks: {counts.todo} pending, {counts['in-progress']} in progress, {counts.done} completed.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {KANBAN_COLUMNS.map((column) => (
          <KanbanColumn
            key={column.status}
            column={column}
            tasks={tasks}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
            onDropTask={onDropTask}
            draggedId={draggedId}
            setDraggedId={setDraggedId}
          />
        ))}
      </div>
    </div>
  );
}
