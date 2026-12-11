
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  danger = true,
}) {
  return (
    <Modal open={open} onClose={loading ? undefined : onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center">
        <span
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            danger
              ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
              : 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300'
          }`}
        >
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </span>
        {message ? <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{message}</p> : null}
        <div className="mt-6 flex w-full gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} className="flex-1" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
