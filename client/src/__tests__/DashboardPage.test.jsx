import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { TasksProvider } from '../context/TasksContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn(), put: vi.fn(), patch: vi.fn() },
}));

const mockTasks = [
  { _id: '1', title: 'Task One', description: 'Desc 1', status: 'todo', priority: 'high', createdAt: '2024-01-02T00:00:00.000Z' },
  { _id: '2', title: 'Task Two', description: 'Desc 2', status: 'done', priority: 'low', createdAt: '2024-01-01T00:00:00.000Z' },
];

function renderDashboard() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <ToastProvider>
          <TasksProvider>
            <DashboardPage />
          </TasksProvider>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Alex Doe', email: 'alex@test.com' }));
    localStorage.setItem('token', 'valid-token');
    api.get.mockResolvedValue({ data: { tasks: mockTasks } });
  });

  it('renders welcome, statistics and recent tasks from API data', async () => {
    renderDashboard();

    expect(await screen.findByRole('heading', { name: /welcome back, alex/i })).toBeInTheDocument();

    // Stat cards — “Pending”/“Completed” also appear as badges + <option>s,
    // so scope the stat labels to the statistics region.
    const stats = screen.getByRole('region', { name: /task statistics/i });
    expect(within(stats).getByText('Total Tasks')).toBeInTheDocument();
    expect(within(stats).getByText('Pending')).toBeInTheDocument();
    expect(within(stats).getByText('In Progress')).toBeInTheDocument();
    expect(within(stats).getByText('Completed')).toBeInTheDocument();
    expect(within(stats).getByText('Overdue')).toBeInTheDocument();

    // Recent tasks (cards appear in the recent section; titles may repeat in upcoming only if dated)
    expect(await screen.findByText('Task One')).toBeInTheDocument();
    expect(screen.getByText('Task Two')).toBeInTheDocument();

    // Progress summary
    expect(screen.getByText(/1 of 2 completed/i)).toBeInTheDocument();
  });

  it('creates a task through the modal', async () => {
    api.post.mockResolvedValue({
      data: { task: { _id: '3', title: 'New Task', status: 'todo', priority: 'medium' } },
    });
    renderDashboard();
    await screen.findByText('Task One');

    // Header button matches exactly; the empty-state shortcut shares the name.
    fireEvent.click(screen.getAllByRole('button', { name: /create task/i })[0]);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: /create task/i })).toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText(/title/i), { target: { value: 'New Task' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /^create task$/i }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        '/tasks',
        expect.objectContaining({ title: 'New Task' })
      )
    );
  });

  it('validates title in the create modal', async () => {
    renderDashboard();
    await screen.findByText('Task One');

    // Header button matches exactly; the empty-state shortcut shares the name.
    fireEvent.click(screen.getAllByRole('button', { name: /create task/i })[0]);
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /^create task$/i }));

    await waitFor(() => expect(within(dialog).getByText('Title is required')).toBeInTheDocument());
    expect(api.post).not.toHaveBeenCalled();
  });

  it('asks for confirmation before deleting a task', async () => {
    api.delete.mockResolvedValue({});
    renderDashboard();
    await screen.findByText('Task One');

    // Recent-tasks cards expose icon delete buttons with accessible names.
    const deleteButtons = screen.getAllByRole('button', { name: /delete task one/i });
    fireEvent.click(deleteButtons[0]);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: /delete task/i })).toBeInTheDocument();
    expect(api.delete).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: /^delete$/i }));

    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/tasks/1'));
  });

  it('updates status via the card status select', async () => {
    api.patch.mockResolvedValue({
      data: { task: { ...mockTasks[0], status: 'in-progress' } },
    });
    renderDashboard();
    await screen.findByText('Task One');

    const select = screen.getByLabelText(/move task one to status/i);
    fireEvent.change(select, { target: { value: 'in-progress' } });

    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/tasks/1', { status: 'in-progress' }));
  });

  it('shows empty state when there are no tasks', async () => {
    api.get.mockResolvedValue({ data: { tasks: [] } });
    renderDashboard();

    expect(await screen.findByText(/no tasks yet/i)).toBeInTheDocument();
    expect(screen.getByText(/no upcoming deadlines/i)).toBeInTheDocument();
  });
});
