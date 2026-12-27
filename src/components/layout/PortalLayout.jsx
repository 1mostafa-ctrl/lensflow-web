// File purpose: client portal shell — dark glass top nav + mobile menu + navy canvas + grain.

import { useState } from 'react'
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
  const [open, setOpen] = useState(false)                             // Mobile menu open state.

  async function handleLogout() {
    await logout()
    navigate('/')
    setOpen(false)
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-navy-deep text-slate-100">
      <GrainOverlay />

      {/* Floating glass header */}
      <div className="sticky top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4 md:px-6">
        <header className="relative mx-auto max-w-6xl rounded-2xl border border-lake/20 bg-navy/60 px-4 py-3 backdrop-blur-xl md:px-6">
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className="font-display text-lg font-semibold tracking-tight text-white">
              LensFlow
            </Link>

            {/* Desktop nav */}
            <nav className="hidden items-center gap-4 text-sm md:flex">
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

            {/* Mobile trigger */}
            <button
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              className="rounded-md border border-lake/20 px-2.5 py-1.5 text-sm text-slate-200 transition hover:bg-lake/10 md:hidden"
            >
              {open ? '✕' : '☰'}
            </button>
          </div>

          {/* Mobile dropdown */}
          {open && (
            <nav className="mt-3 flex flex-col gap-1 border-t border-lake/15 pt-3 text-sm md:hidden">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-md px-2 py-2 transition ${
                      isActive ? 'bg-sun/10 font-medium text-sun' : 'text-slate-300 hover:bg-lake/5 hover:text-white'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <button onClick={handleLogout} className="rounded-md px-2 py-2 text-left text-slate-300 transition hover:bg-lake/5 hover:text-white">
                Logout
              </button>
            </nav>
          )}
        </header>
      </div>

      {/* Content container — reduced padding on mobile */}
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  )
}