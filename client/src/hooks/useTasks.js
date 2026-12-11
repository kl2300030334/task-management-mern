import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../services/api';

function errorMessage(err, fallback) {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.errors?.[0] ||
    err?.message ||
    fallback
  );
}

/**
 * Single fetch of GET /tasks for the current user, with optimistic mutators
 * that roll back on failure. Endpoint contract is unchanged:
 * POST /tasks, PATCH /tasks/:id, DELETE /tasks/:id -> { task } / { tasks }.
 */
export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/tasks');
      if (mountedRef.current) setTasks(res.data.tasks || []);
      return res.data.tasks || [];
    } catch (err) {
      const message = errorMessage(err, 'Failed to load tasks');
      if (mountedRef.current) setError(message);
      throw err;
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks().catch(() => {});
  }, [fetchTasks]);

  const createTask = useCallback(async (payload) => {
    const res = await api.post('/tasks', payload);
    const task = res.data.task;
    setTasks((prev) => [task, ...prev]);
    return task;
  }, []);

  const updateTask = useCallback(async (id, patch) => {
    const snapshot = tasks;
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, ...patch } : t)));
    try {
      const res = await api.patch(`/tasks/${id}`, patch);
      const updated = res.data.task;
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
      return updated;
    } catch (err) {
      setTasks(snapshot);
      throw err;
    }
  }, [tasks]);

  const updateTaskStatus = useCallback(
    async (id, status) => updateTask(id, { status }),
    [updateTask]
  );

  const deleteTask = useCallback(async (id) => {
    const snapshot = tasks;
    setTasks((prev) => prev.filter((t) => t._id !== id));
    try {
      await api.delete(`/tasks/${id}`);
    } catch (err) {
      setTasks(snapshot);
      throw err;
    }
  }, [tasks]);

  return {
    tasks,
    loading,
    error,
    refetch: fetchTasks,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    setTasks,
  };
}

export default useTasks;
