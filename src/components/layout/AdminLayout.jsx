// File purpose: admin console shell — solid navy sidebar, Sun Yellow active indicator, navy canvas.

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

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="relative flex min-h-screen bg-navy-deep text-slate-100">
      <GrainOverlay />

      {/* Sidebar — solid navy, Lake Blue hairline on right */}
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

      {/* Right column — no z-index here so fixed drawers/modals sit above everything */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-lake/15 bg-navy/40 px-6 py-3 backdrop-blur-xl">
          <div className="font-mono text-xs text-slate-500">
            studio · <span className="text-lake">console</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-slate-400">{user?.name}</span>
            <button onClick={handleLogout} className="text-slate-400 transition hover:text-white">
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}