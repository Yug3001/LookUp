/**
 * components/ProtectedRoute.jsx
 * Redirects unauthenticated users to /login.
 * Wrap any route that requires login with this component.
 */

import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  return children
}
