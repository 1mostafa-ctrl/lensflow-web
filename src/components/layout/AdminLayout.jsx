// File purpose: admin console shell — solid navy sidebar on md+, slide-in drawer on mobile.

import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import GrainOverlay from '../GrainOverlay'

const links = [
  { to: '/admin/dashboard', label: 'Overview' },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/packages', label: 'Packages' },
  { to: '/admin/invoices', label: 'Invoices' },
  { to: '/admin/users', label: 'Clients' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)           // Mobile drawer state.

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="relative flex min-h-screen bg-navy-deep text-slate-100">
      <GrainOverlay />

      {/* ── Desktop sidebar (md+) ─────────────────────── */}
      <aside className="hidden w-60 shrink-0 border-r border-lake/15 bg-navy p-5 md:block">
        <div className="mb-8">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Studio console</div>
          <div className="mt-1 font-display text-xl font-semibold text-white">LensFlow</div>
        </div>
        
        <nav className="flex flex-col gap-1 text-sm">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 transition ${
                  isActive
                    ? 'border-l-2 border-sun bg-sun/10 font-medium text-sun'
                    : 'border-l-2 border-transparent text-slate-400 hover:bg-lake/5 hover:text-white'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* ── Mobile drawer (below md) ──────────────────── */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-navy-deep/70 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          {/* Panel */}
          <aside className="relative flex h-full w-64 max-w-[80vw] flex-col border-r border-lake/15 bg-navy p-5 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Studio console</div>
                <div className="mt-1 font-display text-xl font-semibold text-white">LensFlow</div>
              </div>
              <button
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="rounded-md border border-lake/20 px-2.5 py-1 text-sm text-slate-400 transition hover:text-white"
              >
                ✕
              </button>
            </div>

            <nav className="flex flex-col gap-1 text-sm">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileNavOpen(false)}                 // Close drawer on navigation.
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2.5 transition ${
                      isActive
                        ? 'border-l-2 border-sun bg-sun/10 font-medium text-sun'
                        : 'border-l-2 border-transparent text-slate-400 hover:bg-lake/5 hover:text-white'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-auto border-t border-lake/15 pt-4 text-sm">
              <div className="mb-2 truncate text-xs text-slate-500">{user?.email}</div>
              <button
                onClick={handleLogout}
                className="w-full rounded-md border border-lake/30 px-3 py-2 text-left text-slate-300 transition hover:bg-lake/10"
              >
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ── Right column ───────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-lake/15 bg-navy/40 px-4 py-3 backdrop-blur-xl sm:px-6">
          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation"
            className="rounded-md border border-lake/20 px-2.5 py-1.5 text-sm text-slate-300 transition hover:bg-lake/10 md:hidden"
          >
            ☰
          </button>

          <div className="hidden font-mono text-xs text-slate-500 sm:block">
            studio · <span className="text-lake">console</span>
          </div>

          <div className="flex items-center gap-3 text-sm sm:gap-4">
            <span className="hidden max-w-[160px] truncate text-slate-400 sm:inline">{user?.name}</span>
            <button onClick={handleLogout} className="text-slate-400 transition hover:text-white">
              Logout
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}