// File purpose: public page shell — nav + content + footer.

import { Outlet } from 'react-router-dom'                               // Renders child routes.
import PublicNav from './PublicNav'                                     // Top navigation.

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Top bar */}
      <PublicNav />

      {/* Main grows to fill */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Tiny footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} LensFlow Studio
      </footer>
    </div>
  )
}