// File purpose: client portal shell — dark glass top nav + navy canvas + grain.

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import GrainOverlay from '../GrainOverlay'

const links = [
  { to: '/portal/bookings', label: 'My bookings' },
  { to: '/portal/invoices', label: 'Invoices' },
  { to: '/portal/profile', label: 'Profile' },
]

export default function PortalLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-navy-deep text-slate-100">
      <GrainOverlay />

      {/* Floating glass header */}
      <div className="sticky top-0 z-40 px-4 pt-4 md:px-6">
        <header className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-lake/20 bg-navy/60 px-4 py-3 backdrop-blur-xl md:px-6">
          <Link to="/" className="font-display text-lg font-semibold tracking-tight text-white">
            LensFlow
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `transition ${isActive ? 'text-sun' : 'text-slate-400 hover:text-white'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <button onClick={handleLogout} className="text-slate-400 transition hover:text-white">
              Logout
            </button>
          </nav>
        </header>
      </div>

      {/* Content container — no z-index here so fixed modals/lightboxes sit above the navbar */}
      <main className="mx-auto w-full max-w-6xl flex-1 p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  )
}