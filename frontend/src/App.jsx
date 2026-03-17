import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Auth pages
import Login    from './pages/Login';
import Register from './pages/Register';

// Student pages (you will build these next)
import Dashboard from './pages/Dashboard';
import Courses   from './pages/Courses';
import Schedule  from './pages/Schedule';
import Quiz      from './pages/Quiz';

// Admin pages (you will build these later)
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers     from './pages/AdminUsers';
import AdminContent   from './pages/AdminContent';

// Layout wrapper (sidebar + navbar)
import Layout from './components/Layout';

// ─────────────────────────────────────────────────────────────────────────────
// ProtectedRoute — wraps any page that needs login
// If the user is NOT logged in: redirect to /login
// If the user IS logged in but wrong role: redirect to their correct page
// ─────────────────────────────────────────────────────────────────────────────
function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem('token');
  const user  = JSON.parse(localStorage.getItem('user') || 'null');

  // Not logged in at all → go to login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but trying to access wrong role's area
  // e.g. a student trying to visit /admin
  if (requiredRole && user.role !== requiredRole) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// ─────────────────────────────────────────────────────────────────────────────
// App — main router
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ── Public routes (no login needed) ──────────────────────────────── */}
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ── Student routes (login required, role = student) ───────────────── */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/courses"
          element={
            <ProtectedRoute>
              <Layout>
                <Courses />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/schedule"
          element={
            <ProtectedRoute>
              <Layout>
                <Schedule />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/quiz"
          element={
            <ProtectedRoute>
              <Layout>
                <Quiz />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* ── Admin routes (login required, role = admin) ────────────────────── */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AdminDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AdminUsers />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/content"
          element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AdminContent />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* ── Default redirect ─────────────────────────────────────────────── */}
        {/* visiting "/" → send to dashboard (ProtectedRoute will redirect
            to /login if not logged in) */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Catch-all: any unknown URL → login */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}
