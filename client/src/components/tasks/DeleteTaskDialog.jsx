import { useState } from 'react';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import { useToast } from '../../context/ToastContext';

/**
 * Delete confirmation wrapper around ConfirmDialog.
 * Props: task (object or null), open, onClose, onDeleted(task)
 * Fires the existing DELETE /tasks/:id; parent owns list state via callback.
 */
export default function DeleteTaskDialog({ task, open, onClose, onDeleted, deleteTask }) {
  const toast = useToast();
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!task) return;
    setDeleting(true);
    try {
      if (deleteTask) await deleteTask(task._id);
      toast?.success?.('Task deleted');
      onDeleted?.(task);
      onClose?.();
    } catch (err) {
      toast?.error?.(err?.response?.data?.message || 'Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ConfirmDialog
      open={open && Boolean(task)}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Delete task?"
      message={
        task ? (
          <>
            “<span className="font-semibold text-slate-900 dark:text-white">{task.title}</span>” will be permanently
            deleted. This action cannot be undone.
          </>
        ) : (
          'This task will be permanently deleted.'
        )
      }
      confirmLabel="Delete"
      loading={deleting}
      danger
    />
  );
}
