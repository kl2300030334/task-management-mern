import { useLocation, useNavigate, useParams } from 'react-router-dom';
import TaskModal from '../components/tasks/TaskModal.jsx';

/**
 * Deep-link host for /tasks/:id — renders the shared edit modal over the
 * dashboard shell. TaskModal saves with PATCH /tasks/:id (fetching via
 * GET /tasks/:id when given only an id) and navigates back to /dashboard.
 * The old full-page TaskDetailPage is replaced by this host.
 */
export default function TaskModalHost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const close = () => navigate('/dashboard');

  return (
    <div>
      <TaskModal open onClose={close} task={{ _id: id }} />
      {/* Keep the underlying page context stable for screen readers */}
      <p className="sr-only" aria-hidden="true">
        Editing task from {location.pathname}
      </p>
    </div>
  );
}
