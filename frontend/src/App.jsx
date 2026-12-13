/**
 * App.jsx
 * Root routing:
 *   /           → LandingPage  (public)
 *   /login      → LoginPage    (public)
 *   /signup     → SignupPage   (public)
 *   /app        → Home         (protected — requires login)
 *   /my-uploads → MyUploads    (protected — requires login)
 *   *           → redirect /
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar         from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import InstallPrompt  from './components/InstallPrompt'
import LandingPage    from './pages/LandingPage'
import LoginPage      from './pages/LoginPage'
import SignupPage     from './pages/SignupPage'
import Home           from './pages/Home'
import MyUploads      from './pages/MyUploads'
import AuditLogsPage  from './pages/AuditLogsPage'

/** Layout wrapper — Navbar + page content for authenticated app pages */
function AppLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <InstallPrompt />
    </>
  )
}


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public pages ── */}
        <Route path="/"       element={<LandingPage />} />
        <Route path="/login"  element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* ── Protected pages (redirect to /login if no token) ── */}
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppLayout><Home /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-uploads"
          element={
            <ProtectedRoute>
              <AppLayout><MyUploads /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/audit-logs"
          element={
            <ProtectedRoute>
              <AppLayout><AuditLogsPage /></AppLayout>
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
