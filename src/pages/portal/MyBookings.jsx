// File purpose: client bookings list — mobile-friendly header, horizontal tab scroll, compact cards.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import { formatDate, formatTimeRange } from '../../utils/format'

const tabs = [
  { key: 'all', label: 'All' },
  { key: 'requested', label: 'Requested' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'proofs_ready', label: 'Proofs ready' },
  { key: 'client_selected', label: 'Submitted' },
  { key: 'delivered', label: 'Delivered' },
]

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState('all')

  useEffect(() => {
    let cancelled = false
    api.get('/bookings/my')
      .then((res) => { if (!cancelled) setBookings(res.data.data || []) })
      .catch(() => toast.error('Could not load bookings.'))
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  const visible = active === 'all' ? bookings : bookings.filter((b) => b.status === active)

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col items-start gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div>
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Client portal</div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">My bookings</h1>
          <p className="mt-1 text-sm text-slate-400">Track shoots, view proofs, download finals.</p>
        </div>
        <Link
          to="/portal/book"
          className="w-full rounded-md bg-sun px-4 py-2.5 text-center text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] sm:w-auto sm:py-2"
        >
          Book a shoot
        </Link>
      </div>

      {/* Status tabs — horizontal scroll on mobile */}
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mb-6 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              active === t.key ? 'text-navy' : 'text-slate-400 hover:text-white'
            }`}
          >
            {active === t.key && (
              <motion.span
                layoutId="myBookingsTabPill"
                className="absolute inset-0 -z-10 rounded-full bg-sun"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl border border-lake/10 bg-navy-surface/40 motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {!loading && visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-lake/20 bg-navy/40 p-10 text-center">
          <p className="mb-3 text-slate-400">
            {active === 'all' ? 'No bookings yet.' : `No bookings with status “${active.replace('_', ' ')}”.`}
          </p>
          <Link to="/packages" className="text-sm font-medium text-sun underline-offset-4 hover:underline">
            Browse packages
          </Link>
        </div>
      )}

      {!loading && visible.length > 0 && (
        <div className="space-y-3">
          {visible.map((b) => (
            <Link
              key={b.id}
              to={`/portal/bookings/${b.id}`}
              className="block rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-sun/60"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{b.reference_code}</span>
                    <StatusBadge status={b.status} dark />
                  </div>
                  <div className="font-display text-base font-semibold text-white sm:text-lg">
                    {b.package?.title}
                  </div>
                  <div className="mt-1 text-sm text-slate-400">
                    {formatDate(b.shoot_date)} · {formatTimeRange(b.start_time, b.end_time)}
                  </div>
                  <div className="text-xs text-slate-500">{b.location_address}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-base font-semibold text-white sm:text-lg">
                    ${b.invoice?.total_amount}
                  </div>
                  <div className="font-mono text-xs text-slate-500 capitalize">
                    {b.invoice?.payment_status?.replace('_', ' ')}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}