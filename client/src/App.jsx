import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { TasksProvider } from './context/TasksContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import Login from './pages/LoginPage.jsx';
import Register from './pages/RegisterPage.jsx';
import Dashboard from './pages/DashboardPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import TaskModalHost from './pages/TaskModalHost.jsx';

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <NavigateToDashboard /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <NavigateToDashboard /> : <Register />} />

      <Route
        element={
          <ProtectedRoute>
            <TasksProvider>
              <AppLayout />
            </TasksProvider>
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/tasks/:id" element={<TaskModalHost />} />
      </Route>

      <Route path="*" element={<NavigateToDashboard />} />
    </Routes>
  );
}

function NavigateToDashboard() {
  return <Navigate to="/dashboard" replace />;
}
