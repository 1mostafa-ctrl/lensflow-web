// File purpose: colored status pill with optional pulsing dot for active states.

import { motion } from 'framer-motion'                                  // For pulse animation.
import { statusLabel } from '../utils/format'                           // Status label mapping.

const colors = {                                                        // Tailwind class sets per status.
  requested:        'bg-amber-100 text-amber-800',                      // Waiting on admin.
  confirmed:        'bg-blue-100 text-blue-800',                        // Scheduled.
  shoot_completed:  'bg-purple-100 text-purple-800',                    // Shoot done, waiting for uploads.
  proofs_ready:     'bg-indigo-100 text-indigo-800',                    // Waiting on client picks (pulse).
  client_selected:  'bg-teal-100 text-teal-800',                        // Selection submitted.
  delivered:        'bg-green-100 text-green-800',                      // Final.
  cancelled:        'bg-slate-100 text-slate-600',                      // Cancelled.
}

const pulseStates = ['proofs_ready', 'confirmed']                       // Statuses that deserve a pulsing dot.

export default function StatusBadge({ status, size = 'sm' }) {         // `size` optional: sm | md.
  const cls = colors[status] || 'bg-slate-100 text-slate-600'           // Fallback class.
  const padding = size === 'md' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs'  // Size variant.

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