// File purpose: floating glass navbar for public pages, with mobile dropdown menu.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function PublicNav() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)                             // Mobile menu open state.

  async function handleLogout() {
    await logout()
    navigate('/')
    setOpen(false)
  }

  return (
    <div className="sticky top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4 md:px-6">
      <header className="relative mx-auto max-w-6xl rounded-2xl border border-lake/20 bg-navy/60 px-4 py-3 backdrop-blur-xl md:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="font-display text-lg font-semibold tracking-tight text-white" onClick={() => setOpen(false)}>
            LensFlow
          </Link>

          {/* Desktop nav (md+) */}
          <nav className="hidden items-center gap-5 text-sm md:flex">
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

          {/* Mobile trigger (below md) */}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-md border border-lake/20 px-2.5 py-1.5 text-sm text-slate-200 transition hover:bg-lake/10 md:hidden"
          >
            {open ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile dropdown panel */}
        {open && (
          <nav className="mt-3 flex flex-col gap-1 border-t border-lake/15 pt-3 text-sm md:hidden">
            <Link to="/packages" onClick={() => setOpen(false)} className="rounded-md px-2 py-2 text-slate-300 hover:bg-lake/5 hover:text-white">
              Packages
            </Link>

            {!user && (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="rounded-md px-2 py-2 text-slate-300 hover:bg-lake/5 hover:text-white">
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="mt-1 rounded-md bg-sun px-3 py-2 text-center text-xs font-semibold text-navy transition hover:bg-sun-hover"
                >
                  Get started
                </Link>
              </>
            )}

            {user && isAdmin && (
              <Link to="/admin/dashboard" onClick={() => setOpen(false)} className="rounded-md px-2 py-2 text-slate-300 hover:bg-lake/5 hover:text-white">
                Dashboard
              </Link>
            )}

            {user && !isAdmin && (
              <Link to="/portal/bookings" onClick={() => setOpen(false)} className="rounded-md px-2 py-2 text-slate-300 hover:bg-lake/5 hover:text-white">
                My portal
              </Link>
            )}

            {user && (
              <button onClick={handleLogout} className="rounded-md px-2 py-2 text-left text-slate-300 hover:bg-lake/5 hover:text-white">
                Logout
              </button>
            )}
          </nav>
        )}
      </header>
    </div>
  )
}