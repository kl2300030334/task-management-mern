import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../utils/taskUtils.js';

const EMPTY_FORM = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' };

function toDateInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function validate(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Title is required';
  if (form.title.length > 200) errors.title = 'Title must be 200 characters or fewer';
  if (form.dueDate && Number.isNaN(new Date(form.dueDate).getTime())) errors.dueDate = 'Enter a valid date';
  return errors;
}

/**
 * Shared create/edit modal.
 * - Create: POST /tasks with { title, description, status, priority, dueDate }
 * - Edit:   PATCH /tasks/:id with the same fields
 * Props: open, onClose, task (null => create), onSaved(task), onCreated(task)
 */
export default function TaskModal({ open, onClose, task = null, onSaved, onCreated }) {
  const toast = useToast();
  const navigate = useNavigate();
  const isEdit = Boolean(task);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [loadingTask, setLoadingTask] = useState(false);

  // Seed the form when opening. When `task` is only an id reference (deep link
  // /tasks/:id host), fetch the full task first — same GET the old detail page used.
  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;

    async function seed() {
      setErrors({});
      setLoadError('');
      if (!task) {
        setForm(EMPTY_FORM);
        setLoadingTask(false);
        return;
      }
      if (task.title !== undefined) {
        setForm({
          title: task.title || '',
          description: task.description || '',
          status: task.status || 'todo',
          priority: task.priority || 'medium',
          dueDate: toDateInput(task.dueDate),
        });
        setLoadingTask(false);
        return;
      }
      // Deep-link host passes { _id } (or a raw id string).
      const id = typeof task === 'string' ? task : task._id || task.id;
      if (!id) {
        setForm(EMPTY_FORM);
        setLoadingTask(false);
        return;
      }
      setLoadingTask(true);
      try {
        const res = await api.get(`/tasks/${id}`);
        if (cancelled) return;
        const fetched = res.data.task;
        setForm({
          title: fetched.title || '',
          description: fetched.description || '',
          status: fetched.status || 'todo',
          priority: fetched.priority || 'medium',
          dueDate: toDateInput(fetched.dueDate),
        });
      } catch (err) {
        if (!cancelled) setLoadError(err?.response?.data?.message || 'Failed to load task');
      } finally {
        if (!cancelled) setLoadingTask(false);
      }
    }

    seed();
    return () => {
      cancelled = true;
    };
  }, [open, task]);

  const setField = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleClose = () => {
    if (submitting) return;
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate || undefined,
    };
    // Drop undefined keys so PATCH never wipes fields unintentionally.
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

    setSubmitting(true);
    try {
      if (isEdit) {
        const id = typeof task === 'string' ? task : task._id || task.id;
        const res = await api.patch(`/tasks/${id}`, payload);
        toast?.success?.('Task updated');
        onSaved?.(res.data.task);
      } else {
        const res = await api.post('/tasks', payload);
        toast?.success?.('Task created');
        onCreated?.(res.data.task);
        onSaved?.(res.data.task);
      }
      onClose?.();
      // Deep-link host: after saving from /tasks/:id, return to the dashboard.
      if (window.location.pathname.startsWith('/tasks/')) navigate('/dashboard');
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.join?.(', ') ||
        (isEdit ? 'Failed to update task' : 'Failed to create task');
      toast?.error?.(message);
      setErrors((prev) => ({ ...prev, form: message }));
    } finally {
      setSubmitting(false);
    }
  };

  const selectClass =
    'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white';

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEdit ? 'Edit task' : 'Create task'}
      description={isEdit ? 'Update the details below.' : 'Add a new task to your list.'}
    >
      {loadingTask ? (
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">Loading task…</p>
      ) : loadError ? (
        <div className="py-4 text-center">
          <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">{loadError}</p>
          <Button variant="secondary" className="mt-4" onClick={handleClose}>Close</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {errors.form ? (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
              {errors.form}
            </p>
          ) : null}

          <Input
            id="task-title"
            label="Title"
            value={form.title}
            onChange={setField('title')}
            error={errors.title}
            placeholder="e.g. Prepare presentation slides"
            autoFocus
          />

          <div className="mt-4">
            <label htmlFor="task-description" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Description <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="task-description"
              value={form.description}
              onChange={setField('description')}
              rows={3}
              placeholder="Add a short description…"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-status" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Status</label>
              <select id="task-status" value={form.status} onChange={setField('status')} className={selectClass}>
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-priority" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Priority</label>
              <select id="task-priority" value={form.priority} onChange={setField('priority')} className={selectClass}>
                {PRIORITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <Input
              id="task-due-date"
              label="Due date"
              type="date"
              value={form.dueDate}
              onChange={setField('dueDate')}
              error={errors.dueDate}
            />
          </div>

          <div className="mt-6 flex gap-3">
            <Button type="button" variant="secondary" className="flex-1" onClick={handleClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={submitting}>
              {isEdit ? 'Save changes' : 'Create task'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
