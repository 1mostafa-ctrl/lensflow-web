// File purpose: router — public, auth, client portal, admin dashboard.

import { Navigate, Route, Routes } from 'react-router-dom'               // Router primitives.

import ProtectedRoute from './components/ProtectedRoute'                // Role-aware guard.
import PublicLayout from './components/layout/PublicLayout'             // Public shell.
import PortalLayout from './components/layout/PortalLayout'             // Client shell.
import AdminLayout from './components/layout/AdminLayout'               // Admin shell.

import Landing from './pages/public/Landing'                            // Landing page.
import Packages from './pages/public/Packages'                          // Public catalog.
import Login from './pages/auth/Login'                                  // Unified login.
import Register from './pages/auth/Register'                            // Register (form + OTP).
import ForgotPassword from './pages/auth/ForgotPassword'                // Password reset.

import BookShoot from './pages/portal/BookShoot'                        // Booking page.
import MyBookings from './pages/portal/MyBookings'                      // Bookings list.
import BookingDetail from './pages/portal/BookingDetail'                // Booking detail.
import ClientInvoices from './pages/portal/ClientInvoices'              // Client invoices.
import Profile from './pages/portal/Profile'                            // Profile page.

import AdminDashboard from './pages/admin/AdminDashboard'               // Dashboard.
import AdminBookings from './pages/admin/AdminBookings'                 // Bookings table.
import AdminBookingDetail from './pages/admin/AdminBookingDetail'       // Booking detail.
import AdminPackages from './pages/admin/AdminPackages'                 // Packages CRUD.
import AdminInvoices from './pages/admin/AdminInvoices'                 // Invoices table.
import AdminUsers from './pages/admin/AdminUsers'                       // Users directory.

export default function App() {
  return (
    <Routes>
      {/* Public shell */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Client portal — requires client role */}
      <Route element={<ProtectedRoute role="client" />}>
        <Route element={<PortalLayout />}>
          <Route path="/portal/bookings" element={<MyBookings />} />
          <Route path="/portal/book/:packageSlug?" element={<BookShoot />} />
          <Route path="/portal/bookings/:id" element={<BookingDetail />} />
          <Route path="/portal/invoices" element={<ClientInvoices />} />
          <Route path="/portal/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Admin dashboard — requires admin role */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
          <Route path="/admin/bookings/:id" element={<AdminBookingDetail />} />
          <Route path="/admin/packages" element={<AdminPackages />} />
          <Route path="/admin/invoices" element={<AdminInvoices />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}