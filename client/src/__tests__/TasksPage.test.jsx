import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TasksPage from '../pages/TasksPage.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { TasksProvider } from '../context/TasksContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn(), put: vi.fn(), patch: vi.fn() },
}));

const mockTasks = [
  { _id: '1', title: 'Alpha task', description: 'First', status: 'todo', priority: 'high', createdAt: '2024-01-03T00:00:00.000Z' },
  { _id: '2', title: 'Beta task', description: 'Second', status: 'done', priority: 'low', createdAt: '2024-01-02T00:00:00.000Z' },
  { _id: '3', title: 'Gamma report', description: 'Third', status: 'in-progress', priority: 'medium', createdAt: '2024-01-01T00:00:00.000Z' },
];

function renderTasks(route = '/tasks') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <TasksProvider>
              <TasksPage />
            </TasksProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('TasksPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Alex', email: 'a@test.com' }));
    localStorage.setItem('token', 'valid-token');
    api.get.mockResolvedValue({ data: { tasks: mockTasks } });
  });

  it('renders list view with toolbar filters', async () => {
    renderTasks();
    expect(await screen.findByText('Alpha task')).toBeInTheDocument();
    expect(screen.getByText('Beta task')).toBeInTheDocument();
    expect(screen.getByLabelText(/search tasks/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by priority/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/sort tasks/i)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /list/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /kanban/i })).toBeInTheDocument();
  });

  it('filters by sidebar status query param', async () => {
    renderTasks('/tasks?status=done');
    expect(await screen.findByText('Beta task')).toBeInTheDocument();
    expect(screen.queryByText('Alpha task')).not.toBeInTheDocument();
  });

  it('searches tasks client-side', async () => {
    renderTasks();
    await screen.findByText('Alpha task');

    const search = screen.getByLabelText(/search tasks/i);
    fireEvent.change(search, { target: { value: 'gamma' } });

    await waitFor(() => {
      expect(screen.getByText('Gamma report')).toBeInTheDocument();
      expect(screen.queryByText('Alpha task')).not.toBeInTheDocument();
    });
  });

  it('shows Kanban columns with task counts', async () => {
    renderTasks();
    await screen.findByText('Alpha task');

    fireEvent.click(screen.getByRole('tab', { name: /kanban/i }));

    expect(screen.getByRole('region', { name: /pending column/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /in progress column/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /completed column/i })).toBeInTheDocument();
    expect(screen.getByText('Alpha task')).toBeInTheDocument();
    expect(localStorage.getItem('taskflow-tasks-view')).toBe('kanban');
  });

  it('moves a task via Kanban status select (PATCH contract)', async () => {
    api.patch.mockResolvedValue({ data: { task: { ...mockTasks[0], status: 'done' } } });
    renderTasks();
    await screen.findByText('Alpha task');

    fireEvent.click(screen.getByRole('tab', { name: /kanban/i }));
    await screen.findByText('Alpha task');

    const select = screen.getByLabelText(/move alpha task to status/i);
    fireEvent.change(select, { target: { value: 'done' } });

    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/tasks/1', { status: 'done' }));
  });

  it('shows empty state with clear-filters action when nothing matches', async () => {
    renderTasks();
    await screen.findByText('Alpha task');

    fireEvent.change(screen.getByLabelText(/search tasks/i), { target: { value: 'no-such-task' } });

    expect(await screen.findByText(/no tasks match your filters/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /clear filters/i })).toBeInTheDocument();
  });
});
