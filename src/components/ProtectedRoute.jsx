// File purpose: gate routes by auth state and role with safe redirects.

import { Navigate, Outlet } from 'react-router-dom'                     // Router helpers.
import { useAuth } from '../context/AuthContext'                        // Global auth state.
import LoadingSpinner from './LoadingSpinner'                           // Loading indicator.

export default function ProtectedRoute({ role }) {
  const { user, loading, isAdmin } = useAuth()                          // Read auth info.

  if (loading) return <LoadingSpinner label="Checking session..." />    // Wait for token check.
  if (!user) return <Navigate to="/login" replace />                    // Not logged in → login page.

  if (role === 'admin' && !isAdmin) {                                   // Client trying an admin route.
    return <Navigate to="/portal/bookings" replace />
  }

  if (role === 'client' && isAdmin) {                                   // Admin trying a client route.
    return <Navigate to="/admin/dashboard" replace />
  }

  return <Outlet />                                                     // Allowed → render child routes.
}