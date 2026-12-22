// File purpose: admin bookings table — filters, pagination, status transition drawer.

import { useEffect, useState } from 'react'                            // Hooks.
import { Link } from 'react-router-dom'                                // Routing.
import { AnimatePresence, motion } from 'framer-motion'                 // Drawer + row exit animations.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.
import StatusBadge from '../../components/StatusBadge'                 // Status pill.
import { formatDate, formatTimeRange, statusLabel } from '../../utils/format' // Helpers.

const statuses = ['requested', 'confirmed', 'shoot_completed', 'proofs_ready', 'client_selected', 'delivered', 'cancelled'] // All possible statuses.
const categories = ['automotive', 'motorcycle', 'real_estate']         // All possible categories.

const nextStatuses = {                                                 // Which transitions are allowed.
  requested: ['confirmed', 'cancelled'],
  confirmed: ['shoot_completed', 'cancelled'],
  shoot_completed: ['proofs_ready'],
  proofs_ready: ['client_selected'],
  client_selected: ['delivered'],
  delivered: [],
  cancelled: [],
}

export default function AdminBookings() {                              // Page component.
  const [items, setItems] = useState([])                               // Current page of bookings.
  const [meta, setMeta] = useState(null)                               // Pagination meta.
  const [loading, setLoading] = useState(true)                         // Loading flag.
  const [filters, setFilters] = useState({                             // Active filters.
    status: '',
    category: '',
    from: '',
    to: '',
    search: '',
    page: 1,
  })
  const [drawerBooking, setDrawerBooking] = useState(null)             // Booking being transitioned.
  const [drawerStatus, setDrawerStatus] = useState('')                 // New status in drawer.
  const [drawerComment, setDrawerComment] = useState('')               // Comment in drawer.
  const [drawerSubmitting, setDrawerSubmitting] = useState(false)      // Submitting flag.

  useEffect(() => {                                                     // Fetch when filters change.
    let cancelled = false
    const params = {}                                                   // Build query params.
    if (filters.status) params.status = filters.status
    if (filters.category) params.category = filters.category
    if (filters.from) params.from = filters.from
    if (filters.to) params.to = filters.to
    if (filters.search) params.search = filters.search
    params.page = filters.page

    api.get('/admin/bookings', { params })                              // GET /admin/bookings
      .then((res) => {
        if (cancelled) return
        setItems(res.data.data.items || [])                              // Store rows.
        setMeta(res.data.data.meta)                                      // Store pagination.
      })
      .catch(() => { if (!cancelled) toast.error('Could not load bookings.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [filters])

  function setFilter(field, value) {                                    // Update one filter (resets page).
    setFilters((f) => ({ ...f, [field]: value, page: 1 }))
  }

  function openDrawer(booking) {                                        // Open the status drawer.
    setDrawerBooking(booking)
    const next = nextStatuses[booking.status] || []                     // Allowed next statuses.
    setDrawerStatus(next[0] || '')                                      // Preselect first option.
    setDrawerComment('')
  }

  async function submitDrawer(e) {                                      // Submit status transition.
    e.preventDefault()
    if (!drawerStatus) { toast.error('Choose a status.'); return }
    setDrawerSubmitting(true)
    try {
      await api.patch(`/admin/bookings/${drawerBooking.id}/status`, {   // PATCH status.
        status: drawerStatus,
        comment: drawerComment || null,
      })
      toast.success('Status updated.')
      setDrawerBooking(null)                                            // Close drawer.
      setFilters((f) => ({ ...f }))                                     // Trigger refetch.
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not update status.'))
    } finally {
      setDrawerSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900'

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Bookings</h1>
          <p className="text-sm text-slate-500">Filter, inspect, and advance every booking.</p>
        </div>
      </div>

           {/* Filters */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {/* Search */}
        <input
          type="text"
          placeholder="Search ref / client…"
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
          className={inputClass}
        />

        {/* Status */}
        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)} className={inputClass}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>

        {/* Category */}
        <select value={filters.category} onChange={(e) => setFilter('category', e.target.value)} className={inputClass}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
        </select>

        {/* Shoot date range — From / To */}
        <div className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-2 py-1.5">
          <span className="shrink-0 text-xs font-medium text-slate-500">From</span>
          <input
            type="date"
            value={filters.from}
            onChange={(e) => setFilter('from', e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <div className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-2 py-1.5">
          <span className="shrink-0 text-xs font-medium text-slate-500">To</span>
          <input
            type="date"
            value={filters.to}
            onChange={(e) => setFilter('to', e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Shoot</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => (
                <tr key={b.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{b.reference_code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{b.client?.name}</div>
                    <div className="text-xs text-slate-500">{b.client?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{b.package?.title}</td>
                  <td className="px-4 py-3 text-slate-700">
                    <div>{formatDate(b.shoot_date)}</div>
                    <div className="text-xs text-slate-500">{formatTimeRange(b.start_time, b.end_time)}</div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/admin/bookings/${b.id}`} className="mr-3 text-sm text-slate-600 hover:text-slate-900">
                      Open
                    </Link>
                    <button onClick={() => openDrawer(b)} className="text-sm text-slate-600 hover:text-slate-900">
                      Change status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">No bookings match these filters.</div>
          )}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <div>Page {meta.current_page} of {meta.last_page} · {meta.total} total</div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))}
              disabled={meta.current_page === 1}
              className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setFilters((f) => ({ ...f, page: Math.min(meta.last_page, f.page + 1) }))}
              disabled={meta.current_page === meta.last_page}
              className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Status transition drawer (slide-over from right) */}
      <AnimatePresence>
        {drawerBooking && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-slate-900/40"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerBooking(null)}
            />
            <motion.aside
              className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-xl"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}            // 0.25s easeOut — per plan.
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Change status</h2>
                  <p className="text-xs text-slate-500">
                    {drawerBooking.reference_code} · {drawerBooking.client?.name}
                  </p>
                </div>
                <button onClick={() => setDrawerBooking(null)} className="text-sm text-slate-500 hover:text-slate-900">
                  Close
                </button>
              </div>

              <form onSubmit={submitDrawer} className="flex flex-1 flex-col overflow-y-auto p-6">
                <div className="mb-4">
                  <div className="text-xs uppercase tracking-wide text-slate-500">Current status</div>
                  <div className="mt-1"><StatusBadge status={drawerBooking.status} /></div>
                </div>

                <div className="mb-4">
                  <label className="mb-1 block text-sm font-medium text-slate-700">New status</label>
                  <select
                    value={drawerStatus}
                    onChange={(e) => setDrawerStatus(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">— Choose —</option>
                    {(nextStatuses[drawerBooking.status] || []).map((s) => (
                      <option key={s} value={s}>{statusLabel(s)}</option>
                    ))}
                  </select>
                  {(nextStatuses[drawerBooking.status] || []).length === 0 && (
                    <p className="mt-1 text-xs text-slate-500">This booking is in a final state — no transitions available.</p>
                  )}
                </div>

                <div className="mb-4">
                  <label className="mb-1 block text-sm font-medium text-slate-700">Comment (optional)</label>
                  <textarea
                    rows={3}
                    value={drawerComment}
                    onChange={(e) => setDrawerComment(e.target.value)}
                    placeholder="Reason or note — saved to the audit log"
                    className={inputClass}
                  />
                </div>

                <div className="mt-auto flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setDrawerBooking(null)}
                    className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={drawerSubmitting || !drawerStatus}
                    className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60"
                  >
                    {drawerSubmitting ? 'Saving…' : 'Update status'}
                  </button>
                </div>
              </form>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}