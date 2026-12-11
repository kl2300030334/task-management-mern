import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn(), put: vi.fn(), patch: vi.fn() },
}));

function renderApp(route = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('ProtectedRoute + app shell', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.clearAllMocks();
    api.get.mockImplementation(async (url) => {
      if (url.startsWith('/tasks')) return { data: { tasks: [] } };
      if (url === '/auth/me') return { data: { user: { id: '1', name: 'Test', email: 'a@test.com' } } };
      return { data: {} };
    });
  });

  it('redirects unauthenticated user to login', async () => {
    renderApp('/dashboard');
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /dashboard/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/total tasks/i)).not.toBeInTheDocument();
  });

  it('shows dashboard shell with sidebar navigation when authenticated', async () => {
    localStorage.setItem('token', 'valid-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', name: 'Test', email: 'a@test.com' }));

    renderApp('/dashboard');

    // Sidebar nav (desktop aside renders the primary navigation)
    expect(await screen.findByRole('link', { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /all tasks/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /pending/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /in progress/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /completed/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /settings/i }).length).toBeGreaterThan(0);

    // Dashboard welcome still present inside the shell
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /^login$/i })).not.toBeInTheDocument();
  });

  it('shows live sidebar counts from the shared task list (Pending 1)', async () => {
    localStorage.setItem('token', 'valid-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', name: 'Test', email: 'a@test.com' }));
    api.get.mockImplementation(async (url) => {
      if (url.startsWith('/tasks')) {
        return {
          data: {
            tasks: [
              { _id: '1', title: 'Pending one', status: 'todo', priority: 'high', createdAt: '2024-01-01T00:00:00.000Z' },
              { _id: '2', title: 'Done one', status: 'done', priority: 'low', createdAt: '2024-01-01T00:00:00.000Z' },
            ],
          },
        };
      }
      if (url === '/auth/me') return { data: { user: { id: '1', name: 'Test', email: 'a@test.com' } } };
      return { data: {} };
    });

    renderApp('/dashboard');

    // Dashboard renders from the same shared list as the sidebar.
    expect(await screen.findByText('Pending one')).toBeInTheDocument();

    // Sidebar badges (desktop aside + mobile drawer both render them):
    // All Tasks = 2, Pending = 1, Completed = 1. In Progress stays hidden
    // at 0 in the mock because there are no in-progress tasks.
    await waitFor(() => {
      expect(screen.getAllByText('2').length).toBeGreaterThan(0);
      expect(screen.getAllByText('1').length).toBeGreaterThan(0);
    });

    const pendingLink = screen
      .getAllByRole('link', { name: /pending/i })
      .find((el) => /1/.test(el.textContent));
    expect(pendingLink).toBeTruthy();
    expect(pendingLink.textContent).toMatch(/1/);
  });

  it('persists theme preference and toggles the dark class', async () => {
    localStorage.setItem('token', 'valid-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', name: 'Test', email: 'a@test.com' }));

    renderApp('/dashboard');
    await screen.findByRole('heading', { name: /welcome back/i });

    const toggle = screen.getByRole('button', { name: /switch to (dark|light) mode/i });
    const before = document.documentElement.classList.contains('dark');
    fireEvent.click(toggle);

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(!before);
      expect(localStorage.getItem('taskflow-theme')).toBe(before ? 'light' : 'dark');
    });
  });
});
