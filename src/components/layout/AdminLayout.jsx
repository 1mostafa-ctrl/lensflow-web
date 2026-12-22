// File purpose: admin shell — sidebar + topbar + content.

import { NavLink, Outlet, useNavigate } from 'react-router-dom'         // NavLink + Outlet + navigation.
import { useAuth } from '../../context/AuthContext'                     // Auth state.

const links = [                                                         // Sidebar link definitions.
  { to: '/admin/dashboard', label: 'Overview' },                        // KPIs.
  { to: '/admin/bookings', label: 'Bookings' },                         // Bookings manager.
  { to: '/admin/packages', label: 'Packages' },                         // Package CRUD.
  { to: '/admin/invoices', label: 'Invoices' },                         // Invoice manager.
  { to: '/admin/users', label: 'Clients' },                             // Client directory.
]

export default function AdminLayout() {
  const { user, logout } = useAuth()                                    // Auth.
  const navigate = useNavigate()                                        // Nav helper.

  async function handleLogout() {                                       // Logout button handler.
    await logout()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar visible on medium screens and up */}
      <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white p-4 md:block">
        {/* Brand */}
        <div className="mb-6 text-lg font-semibold text-slate-900">
          LensFlow Admin
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 text-sm">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 transition ${
                  isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Right side: topbar + page content */}
      <div className="flex flex-1 flex-col">
        {/* Topbar */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
          <div className="text-sm text-slate-500">
            Signed in as <span className="font-medium text-slate-900">{user?.name}</span>
          </div>
          <button onClick={handleLogout} className="text-sm text-slate-600 hover:text-slate-900">
            Logout
          </button>
        </header>

        {/* Page content rendered by nested routes */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}