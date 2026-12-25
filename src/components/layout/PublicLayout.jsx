// File purpose: public page shell — dark navy canvas + grain + glass nav.

import { Outlet } from 'react-router-dom'
import PublicNav from './PublicNav'
import GrainOverlay from '../GrainOverlay'

export default function PublicLayout() {
  return (
    <div className="relative flex min-h-screen flex-col bg-navy-deep text-slate-100">
      <GrainOverlay />
      <PublicNav />
      {/* No z-index on main — keeps fixed modals/lightboxes above the nav */}
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-lake/15 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} LensFlow Studio
      </footer>
    </div>
  )
}