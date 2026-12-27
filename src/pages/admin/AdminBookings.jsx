// File purpose: admin bookings table — filters, status drawer, mobile-friendly layout.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import { formatDate, formatTimeRange, statusLabel } from '../../utils/format'

const statuses = ['requested', 'confirmed', 'shoot_completed', 'proofs_ready', 'client_selected', 'delivered', 'cancelled']
const categories = ['automotive', 'motorcycle', 'real_estate']

const nextStatuses = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['shoot_completed', 'cancelled'],
  shoot_completed: ['proofs_ready'],
  proofs_ready: ['client_selected'],
  client_selected: ['delivered'],
  delivered: [],
  cancelled: [],
}

export default function AdminBookings() {
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: '', category: '', from: '', to: '', search: '', page: 1 })
  const [drawerBooking, setDrawerBooking] = useState(null)
  const [drawerStatus, setDrawerStatus] = useState('')
  const [drawerComment, setDrawerComment] = useState('')
  const [drawerSubmitting, setDrawerSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    const params = { page: filters.page }
    if (filters.status) params.status = filters.status
    if (filters.category) params.category = filters.category
    if (filters.from) params.from = filters.from
    if (filters.to) params.to = filters.to
    if (filters.search) params.search = filters.search

    api.get('/admin/bookings', { params })
      .then((res) => {
        if (cancelled) return
        setItems(res.data.data.items || [])
        setMeta(res.data.data.meta)
      })
      .catch(() => { if (!cancelled) toast.error('Could not load bookings.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [filters])

  function setFilter(field, value) {
    setFilters((f) => ({ ...f, [field]: value, page: 1 }))
  }

  function openDrawer(booking) {
    setDrawerBooking(booking)
    const next = nextStatuses[booking.status] || []
    setDrawerStatus(next[0] || '')
    setDrawerComment('')
  }

  async function submitDrawer(e) {
    e.preventDefault()
    if (!drawerStatus) { toast.error('Choose a status.'); return }
    setDrawerSubmitting(true)
    try {
      await api.patch(`/admin/bookings/${drawerBooking.id}/status`, {
        status: drawerStatus,
        comment: drawerComment || null,
      })
      toast.success('Status updated.')
      setDrawerBooking(null)
      setFilters((f) => ({ ...f }))
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not update status.'))
    } finally {
      setDrawerSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy-surface/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun'

  return (
    <div>
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-lake">Bookings</div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">Bookings</h1>
        <p className="mt-1 text-sm text-slate-400">Filter, inspect, and advance every booking.</p>
      </div>

      {/* Filters — compact 2-col grid on mobile */}
      <div className="mb-4 grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-5">
        <input
          type="text"
          placeholder="Search ref / client…"
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
          className={`${inputClass} col-span-2 lg:col-span-1`}
        />
        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)} className={inputClass}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        <select value={filters.category} onChange={(e) => setFilter('category', e.target.value)} className={inputClass}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
        </select>
        <div className="flex items-center gap-2 rounded-md border border-lake/20 bg-navy-surface/60 px-2 py-1.5">
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500">From</span>
          <input type="date" value={filters.from} onChange={(e) => setFilter('from', e.target.value)}
            className="w-full min-w-0 bg-transparent text-sm text-white outline-none" />
        </div>
        <div className="flex items-center gap-2 rounded-md border border-lake/20 bg-navy-surface/60 px-2 py-1.5">
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500">To</span>
          <input type="date" value={filters.to} onChange={(e) => setFilter('to', e.target.value)}
            className="w-full min-w-0 bg-transparent text-sm text-white outline-none" />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 animate-pulse rounded-md bg-navy-surface/40 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-lake/20 bg-navy-surface/40 backdrop-blur-xl">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-lake/15 bg-navy/60 font-mono text-[10px] uppercase tracking-wider text-lake">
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
                <tr key={b.id} className="border-b border-lake/10 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400">{b.reference_code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{b.client?.name}</div>
                    <div className="text-xs text-slate-500">{b.client?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{b.package?.title}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-300">
                    <div>{formatDate(b.shoot_date)}</div>
                    <div className="font-mono text-xs text-slate-500">{formatTimeRange(b.start_time, b.end_time)}</div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} dark /></td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link to={`/admin/bookings/${b.id}`} className="mr-3 text-sm text-lake transition hover:text-white">
                      Open
                    </Link>
                    <button onClick={() => openDrawer(b)} className="text-sm text-lake transition hover:text-white">
                      Change status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-400">No bookings match these filters.</div>
          )}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
          <div>Page {meta.current_page} of {meta.last_page} · {meta.total} total</div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))}
              disabled={meta.current_page === 1}
              className="rounded-md border border-lake/30 px-3 py-1.5 transition hover:bg-lake/10 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setFilters((f) => ({ ...f, page: Math.min(meta.last_page, f.page + 1) }))}
              disabled={meta.current_page === meta.last_page}
              className="rounded-md border border-lake/30 px-3 py-1.5 transition hover:bg-lake/10 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Status drawer */}
      <AnimatePresence>
        {drawerBooking && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-navy-deep/70"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerBooking(null)}
            />
            <motion.aside
              className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-lake/20 bg-navy-surface shadow-2xl"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <div className="flex items-center justify-between border-b border-lake/15 px-4 py-4 sm:px-6">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Change status</div>
                  <h2 className="mt-1 font-display text-lg font-semibold text-white">
                    {drawerBooking.reference_code}
                  </h2>
                  <p className="text-xs text-slate-400">{drawerBooking.client?.name}</p>
                </div>
                <button onClick={() => setDrawerBooking(null)} className="text-sm text-slate-400 transition hover:text-white">
                  Close
                </button>
              </div>

              <form onSubmit={submitDrawer} className="flex flex-1 flex-col overflow-y-auto p-4 sm:p-6">
                <div className="mb-4">
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">Current</div>
                  <StatusBadge status={drawerBooking.status} dark />
                </div>

                <div className="mb-4">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">New status</label>
                  <select value={drawerStatus} onChange={(e) => setDrawerStatus(e.target.value)} className={inputClass}>
                    <option value="">— Choose —</option>
                    {(nextStatuses[drawerBooking.status] || []).map((s) => (
                      <option key={s} value={s}>{statusLabel(s)}</option>
                    ))}
                  </select>
                  {(nextStatuses[drawerBooking.status] || []).length === 0 && (
                    <p className="mt-1 text-xs text-slate-500">Final state — no transitions available.</p>
                  )}
                </div>

                <div className="mb-4">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Comment (optional)</label>
                  <textarea rows={3} value={drawerComment} onChange={(e) => setDrawerComment(e.target.value)}
                    placeholder="Reason or note — saved to the audit log" className={inputClass} />
                </div>

                <div className="mt-auto flex flex-wrap justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setDrawerBooking(null)}
                    className="rounded-md border border-lake/30 px-4 py-2 text-sm text-slate-300 transition hover:bg-lake/10">
                    Cancel
                  </button>
                  <button type="submit" disabled={drawerSubmitting || !drawerStatus}
                    className="rounded-md bg-sun px-4 py-2 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60">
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