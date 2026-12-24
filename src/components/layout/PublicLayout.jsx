// File purpose: public page shell — dark navy canvas + grain + glass nav.

import { Outlet } from 'react-router-dom'                               // Renders child routes.
import PublicNav from './PublicNav'                                     // Glass top navigation.
import GrainOverlay from '../GrainOverlay'                              // Subtle film grain (Phase 1).

export default function PublicLayout() {
  return (
    <div className="relative flex min-h-screen flex-col bg-navy-deep text-slate-100">
      <GrainOverlay />
      <PublicNav />
      <main className="relative z-[2] flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-lake/15 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} LensFlow Studio
      </footer>
    </div>
  )
}