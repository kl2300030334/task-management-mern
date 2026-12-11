import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn(), put: vi.fn(), patch: vi.fn() },
}));

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}));

function renderLogin() {
  return render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  );
}

// Exact-label queries: the visibility toggle's aria-label ("Show/Hide
// password") also matches /password/i, so anchor the label text exactly.
const emailInput = () => screen.getByLabelText(/^email$/i);
const passwordInput = () => screen.getByLabelText(/^password$/i);

describe('LoginPage', () => {
  it('renders email and password fields with branding', () => {
    useAuth.mockReturnValue({ login: vi.fn() });
    renderLogin();
    expect(emailInput()).toBeInTheDocument();
    expect(passwordInput()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /create one/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    // Split-screen brand panel copy (present in DOM on all viewports)
    expect(screen.getByText(/plan less/i)).toBeInTheDocument();
  });

  it('submits credentials and calls auth login', async () => {
    const mockLogin = vi.fn();
    useAuth.mockReturnValue({ login: mockLogin });
    api.post.mockResolvedValue({ data: { user: { id: '1', name: 'Test', email: 'a@test.com' }, token: 'token123' } });

    renderLogin();

    fireEvent.change(emailInput(), { target: { value: 'a@test.com' } });
    fireEvent.change(passwordInput(), { target: { value: 'Password1' } });
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'a@test.com', password: 'Password1' }));
    await waitFor(() => expect(mockLogin).toHaveBeenCalledWith({ id: '1', name: 'Test', email: 'a@test.com' }, 'token123'));
  });

  it('shows error on failed login', async () => {
    useAuth.mockReturnValue({ login: vi.fn() });
    api.post.mockRejectedValue({ response: { data: { message: 'Invalid credentials' } } });

    renderLogin();

    fireEvent.change(emailInput(), { target: { value: 'wrong@test.com' } });
    fireEvent.change(passwordInput(), { target: { value: 'WrongPass1' } });
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials'));
  });

  it('shows inline validation for empty and malformed fields', async () => {
    useAuth.mockReturnValue({ login: vi.fn() });
    renderLogin();

    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    });
    expect(api.post).not.toHaveBeenCalled();

    fireEvent.change(emailInput(), { target: { value: 'not-an-email' } });
    fireEvent.change(passwordInput(), { target: { value: 'Password1' } });
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => expect(screen.getByText('Enter a valid email address')).toBeInTheDocument());
    expect(api.post).not.toHaveBeenCalled();
  });

  it('toggles password visibility', async () => {
    useAuth.mockReturnValue({ login: vi.fn() });
    renderLogin();

    // Exactly one password input lives in the form; the label query can also
    // match the toggle button's accessible name, so scope by placeholder type.
    const password = document.querySelector('input[type="password"]') || screen.getByPlaceholderText(/password/i);
    expect(password).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(password).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: /hide password/i }));
    expect(password).toHaveAttribute('type', 'password');
  });
});
