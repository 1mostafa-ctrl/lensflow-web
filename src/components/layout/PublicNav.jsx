// File purpose: floating glass navbar for the public side.

import { Link, useNavigate } from 'react-router-dom'                    // Routing.
import { useAuth } from '../../context/AuthContext'                     // Auth state.

export default function PublicNav() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="sticky top-0 z-40 px-4 pt-4 md:px-6">
      <header className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-lake/20 bg-navy/60 px-4 py-3 backdrop-blur-xl md:px-6">
        <Link to="/" className="font-display text-lg font-semibold tracking-tight text-white">
          LensFlow
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <Link to="/packages" className="text-slate-300 transition hover:text-sun">Packages</Link>

          {!user && (
            <>
              <Link to="/login" className="text-slate-300 transition hover:text-white">Login</Link>
              <Link
                to="/register"
                className="rounded-md bg-sun px-3 py-1.5 text-xs font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98]"
              >
                Get started
              </Link>
            </>
          )}

          {user && isAdmin && (
            <Link to="/admin/dashboard" className="text-slate-300 transition hover:text-white">Dashboard</Link>
          )}

          {user && !isAdmin && (
            <Link to="/portal/bookings" className="text-slate-300 transition hover:text-white">My portal</Link>
          )}

          {user && (
            <button onClick={handleLogout} className="text-slate-300 transition hover:text-white">Logout</button>
          )}
        </nav>
      </header>
    </div>
  )
}