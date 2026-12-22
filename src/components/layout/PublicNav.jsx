// File purpose: top navigation for public pages.

import { Link, useNavigate } from 'react-router-dom'                    // Link + programmatic nav.
import { useAuth } from '../../context/AuthContext'                     // Auth state.

export default function PublicNav() {
  const { user, isAdmin, logout } = useAuth()                           // Auth helpers.
  const navigate = useNavigate()                                        // Programmatic navigation.

  async function handleLogout() {                                       // Logout handler.
    await logout()                                                      // Clear session.
    navigate('/')                                                       // Go home.
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* Brand */}
        <Link to="/" className="text-lg font-semibold tracking-tight text-slate-900">
          LensFlow
        </Link>

        {/* Link group */}
        <nav className="flex items-center gap-4 text-sm">
          {/* Catalog */}
          <Link to="/packages" className="text-slate-600 hover:text-slate-900">
            Packages
          </Link>

          {/* Guests see Login/Register */}
          {!user && (
            <>
              <Link to="/login" className="text-slate-600 hover:text-slate-900">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-slate-900 px-3 py-1.5 text-white transition hover:bg-slate-800 active:scale-[0.98]"
              >
                Get started
              </Link>
            </>
          )}

          {/* Admin sees dashboard */}
          {user && isAdmin && (
            <Link to="/admin/dashboard" className="text-slate-600 hover:text-slate-900">
              Dashboard
            </Link>
          )}

          {/* Client sees portal */}
          {user && !isAdmin && (
            <Link to="/portal/bookings" className="text-slate-600 hover:text-slate-900">
              My portal
            </Link>
          )}

          {/* Any logged-in user can log out */}
          {user && (
            <button onClick={handleLogout} className="text-slate-600 hover:text-slate-900">
              Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}