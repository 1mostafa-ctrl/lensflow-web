// File purpose: client booking list with status filter tabs + skeleton loading.

import { useEffect, useState } from 'react'                            // Hooks.
import { Link } from 'react-router-dom'                                // Routing.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.
import StatusBadge from '../../components/StatusBadge'                 // Status pill.
import { formatDate, formatTimeRange } from '../../utils/format'       // Format helpers.

const tabs = [                                                          // Filter tab definitions.
  { key: 'all', label: 'All' },
  { key: 'requested', label: 'Requested' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'proofs_ready', label: 'Proofs ready' },
  { key: 'client_selected', label: 'Submitted' },
  { key: 'delivered', label: 'Delivered' },
]

export default function MyBookings() {                                  // Page component.
  const [bookings, setBookings] = useState([])                          // All bookings.
  const [loading, setLoading] = useState(true)                          // Loading flag.
  const [active, setActive] = useState('all')                           // Active filter tab.

  useEffect(() => {                                                     // Fetch on mount.
    let cancelled = false
    api.get('/bookings/my')                                             // GET /bookings/my
      .then((res) => { if (!cancelled) setBookings(res.data.data || []) })
      .catch(() => toast.error('Could not load bookings.'))
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  const visible = active === 'all'                                      // Filter by status tab.
    ? bookings
    : bookings.filter((b) => b.status === active)

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My bookings</h1>
          <p className="text-sm text-slate-500">Track shoots, view proofs, and download finals.</p>
        </div>
        <Link
          to="/portal/book"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
        >
          Book a shoot
        </Link>
      </div>

      {/* Status tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              active === t.key ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && visible.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="mb-3 text-slate-600">
            {active === 'all' ? 'No bookings yet.' : `No bookings with status “${active}”.`}
          </p>
          <Link to="/packages" className="text-sm font-medium text-slate-900 underline">
            Browse packages
          </Link>
        </div>
      )}

      {/* List */}
      {!loading && visible.length > 0 && (
        <div className="space-y-3">
          {visible.map((b) => (
            <Link
              key={b.id}
              to={`/portal/bookings/${b.id}`}
              className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-slate-700">{b.reference_code}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="mt-1 text-base font-medium text-slate-900">{b.package?.title}</div>
                  <div className="text-sm text-slate-600">
                    {formatDate(b.shoot_date)} · {formatTimeRange(b.start_time, b.end_time)}
                  </div>
                  <div className="text-xs text-slate-500">{b.location_address}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-700">${b.invoice?.total_amount}</div>
                  <div className="text-xs text-slate-500 capitalize">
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