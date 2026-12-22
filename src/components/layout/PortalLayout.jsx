// File purpose: client portal shell — top nav + content.

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'    // Router helpers.
import { useAuth } from '../../context/AuthContext'                     // Auth state.

const links = [                                                         // Portal link definitions.
  { to: '/portal/bookings', label: 'My bookings' },                     // Bookings list.
  { to: '/portal/invoices', label: 'Invoices' },                        // Invoices list.
  { to: '/portal/profile', label: 'Profile' },                          // Account settings.
]

export default function PortalLayout() {
  const { logout } = useAuth()                                          // Auth logout.
  const navigate = useNavigate()                                        // Nav helper.

  async function handleLogout() {                                       // Logout handler.
    await logout()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header bar */}
      <header className="border-b border-slate-200 bg-white">
        {/* Inner container */}
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          {/* Brand */}
          <Link to="/" className="text-lg font-semibold text-slate-900">
            LensFlow
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-4 text-sm">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  isActive ? 'font-medium text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }
              >
                {l.label}
              </NavLink>
            ))}
            <button onClick={handleLogout} className="text-slate-600 hover:text-slate-900">
              Logout
            </button>
          </nav>
        </div>
      </header>

      {/* Content container */}
      <main className="mx-auto w-full max-w-6xl flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}