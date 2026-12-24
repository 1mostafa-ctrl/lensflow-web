// File purpose: colored status pill with optional pulsing dot.
// Supports light (existing pages) and dark (proof room · admin navy canvas) variants.

import { motion } from 'framer-motion'                                  // For pulse animation.
import { statusLabel } from '../utils/format'                           // Status label mapping.

const lightColors = {                                                   // Tailwind class sets per status (light canvases).
  requested:        'bg-amber-100 text-amber-800',
  confirmed:        'bg-blue-100 text-blue-800',
  shoot_completed:  'bg-purple-100 text-purple-800',
  proofs_ready:     'bg-indigo-100 text-indigo-800',
  client_selected:  'bg-teal-100 text-teal-800',
  delivered:        'bg-green-100 text-green-800',
  cancelled:        'bg-slate-100 text-slate-600',
}

const darkColors = {                                                    // Tailwind class sets per status (navy canvases).
  requested:        'bg-amber-400/15  text-amber-300  ring-1 ring-amber-400/25',   // Pending
  confirmed:        'bg-blue-400/15   text-blue-300   ring-1 ring-blue-400/25',    // Scheduled
  shoot_completed:  'bg-purple-400/15 text-purple-300 ring-1 ring-purple-400/25',  // Shoot done
  proofs_ready:     'bg-sun/15        text-sun        ring-1 ring-sun/30',         // Sun accent — waiting on client
  client_selected:  'bg-teal-400/15   text-teal-300   ring-1 ring-teal-400/25',    // Selection received
  delivered:        'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25', // Final
  cancelled:        'bg-slate-400/15  text-slate-400  ring-1 ring-slate-400/25',   // Cancelled
}

const pulseStates = ['proofs_ready', 'confirmed']                       // Statuses that deserve a pulsing dot.

export default function StatusBadge({ status, size = 'sm', dark = false }) {
  const palette = dark ? darkColors : lightColors                       // Choose light or dark palette.
  const cls = palette[status] || (dark ? 'bg-slate-400/15 text-slate-400' : 'bg-slate-100 text-slate-600')
  const padding = size === 'md' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${padding} ${cls}`}>
      {/* Pulsing dot only on active states */}
      {pulseStates.includes(status) && (
        <span className="relative flex h-2 w-2">
          <motion.span
            className="absolute inline-flex h-full w-full rounded-full bg-current opacity-60"
            animate={{ scale: [1, 2], opacity: [0.6, 0] }}               // Expanding ring effect.
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
          />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
        </span>
      )}
      {statusLabel(status)}
    </span>
  )
}