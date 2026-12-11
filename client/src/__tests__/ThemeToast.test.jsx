import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../context/ThemeContext.jsx';
import { ToastProvider, useToast } from '../context/ToastContext.jsx';

function ThemeProbe() {
  const { theme, isDark, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <span data-testid="theme-dark">{String(isDark)}</span>
      <button type="button" onClick={toggleTheme}>Toggle theme</button>
    </div>
  );
}

function ToastProbe() {
  const toast = useToast();
  return (
    <div>
      <button type="button" onClick={() => toast.success('Saved successfully')}>Fire success</button>
      <button type="button" onClick={() => toast.error('Something failed')}>Fire error</button>
    </div>
  );
}

describe('ThemeContext', () => {
  it('toggles dark class and persists preference', async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    const initial = screen.getByTestId('theme-value').textContent;
    fireEvent.click(screen.getByRole('button', { name: /toggle theme/i }));

    await waitFor(() => {
      expect(screen.getByTestId('theme-value').textContent).toBe(initial === 'dark' ? 'light' : 'dark');
    });
    expect(document.documentElement.classList.contains('dark')).toBe(initial !== 'dark');
    expect(localStorage.getItem('taskflow-theme')).toBe(initial === 'dark' ? 'light' : 'dark');
  });

  it('restores saved dark preference on mount', async () => {
    localStorage.setItem('taskflow-theme', 'dark');
    document.documentElement.classList.remove('dark');

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    await waitFor(() => expect(screen.getByTestId('theme-value')).toHaveTextContent('dark'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});

describe('ToastContext', () => {
  it('renders success and error toasts', async () => {
    vi.useFakeTimers();
    try {
      render(
        <ToastProvider>
          <ToastProbe />
        </ToastProvider>
      );

      fireEvent.click(screen.getByRole('button', { name: /fire success/i }));
      expect(screen.getByRole('status')).toHaveTextContent('Saved successfully');

      fireEvent.click(screen.getByRole('button', { name: /fire error/i }));
      expect(screen.getByRole('alert')).toHaveTextContent('Something failed');
    } finally {
      act(() => {
        vi.runAllTimers();
      });
      vi.useRealTimers();
    }
  });
});
