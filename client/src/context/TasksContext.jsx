import { createContext, useContext } from 'react';
import { useTasks as useTasksState } from '../hooks/useTasks.js';

const TasksContext = createContext(null);

/**
 * Single shared task list for the whole authenticated shell.
 * Sidebar counts, Dashboard stats, and the Tasks page all read from this
 * one state, so creating/editing/deleting/moving a task updates every
 * count immediately instead of only after a page reload.
 */
export function TasksProvider({ children }) {
  const value = useTasksState();
  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) {
    throw new Error('useTasks must be used inside <TasksProvider>');
  }
  return ctx;
}

export default TasksContext;
