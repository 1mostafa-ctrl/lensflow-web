// File purpose: admin invoices — filter by status, search, mark paid via modal.

import { useEffect, useState } from 'react'                            // Hooks.
import { Link } from 'react-router-dom'                                // Routing.
import { AnimatePresence, motion } from 'framer-motion'                 // Modal animations.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.

const statuses = ['unpaid', 'deposit_paid', 'paid', 'refunded']         // All payment statuses.
const statusClasses = {
  unpaid: 'bg-amber-100 text-amber-800',
  deposit_paid: 'bg-blue-100 text-blue-800',
  paid: 'bg-green-100 text-green-800',
  refunded: 'bg-slate-100 text-slate-600',
}
const statusLabels = { unpaid: 'Unpaid', deposit_paid: 'Deposit paid', paid: 'Paid', refunded: 'Refunded' }

export default function AdminInvoices() {                              // Page component.
  const [items, setItems] = useState([])                               // Current page.
  const [meta, setMeta] = useState(null)                               // Pagination meta.
  const [loading, setLoading] = useState(true)                         // Loading flag.
  const [filters, setFilters] = useState({ status: '', search: '', page: 1 }) // Active filters.
  const [payingInvoice, setPayingInvoice] = useState(null)             // Invoice being marked paid.
  const [paymentMethod, setPaymentMethod] = useState('cash')           // Selected method.
  const [payStatus, setPayStatus] = useState('paid')                   // paid | deposit_paid
  const [submitting, setSubmitting] = useState(false)                  // Submit flag.

  useEffect(() => {                                                     // Fetch when filters change.
    let cancelled = false
    const params = { page: filters.page }                               // Build query.
    if (filters.status) params.status = filters.status
    if (filters.search) params.search = filters.search

    api.get('/admin/invoices', { params })                              // GET /admin/invoices
      .then((res) => {
        if (cancelled) return
        setItems(res.data.data.items || [])
        setMeta(res.data.data.meta)
      })
      .catch(() => { if (!cancelled) toast.error('Could not load invoices.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [filters])

  function setFilter(field, value) {                                    // Update one filter (resets page).
    setFilters((f) => ({ ...f, [field]: value, page: 1 }))
  }

  async function handleMarkPaid(e) {                                    // Submit payment.
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.patch(`/admin/invoices/${payingInvoice.id}/mark-paid`, { // PATCH endpoint.
        payment_method: paymentMethod,
        status: payStatus,
      })
      toast.success('Invoice updated.')
      setPayingInvoice(null)
      setFilters((f) => ({ ...f }))                                     // Trigger refetch.
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not update invoice.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Invoices</h1>
        <p className="text-sm text-slate-500">Track unpaid balances and record offline payments.</p>
      </div>

      {/* Filters */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          type="text"
          placeholder="Search invoice / booking / client…"
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
        />
        <select
          value={filters.status}
          onChange={(e) => setFilter('status', e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
        >
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Deposit</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((inv) => (
                <tr key={inv.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{inv.invoice_number}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{inv.booking?.client?.name}</div>
                    <div className="text-xs text-slate-500">{inv.booking?.client?.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    {inv.booking?.id ? (
                      <Link to={`/admin/bookings/${inv.booking.id}`} className="font-mono text-xs text-slate-700 hover:underline">
                        {inv.booking.reference_code}
                      </Link>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-700">${inv.total_amount}</td>
                  <td className="px-4 py-3 text-slate-700">${inv.deposit_amount}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusClasses[inv.payment_status] || 'bg-slate-100 text-slate-600'}`}>
                      {statusLabels[inv.payment_status] || inv.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {inv.payment_status !== 'paid' && (
                      <button
                        onClick={() => {
                          setPayingInvoice(inv)
                          setPaymentMethod('cash')
                          setPayStatus('paid')
                        }}
                        className="text-sm text-slate-600 hover:text-slate-900"
                      >
                        Mark paid
                      </button>
                    )}
                    {inv.payment_status === 'paid' && <span className="text-xs text-slate-400">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">No invoices match these filters.</div>
          )}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <div>Page {meta.current_page} of {meta.last_page} · {meta.total} total</div>
          <div className="flex gap-2">
            <button onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))} disabled={meta.current_page === 1} className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50">Previous</button>
            <button onClick={() => setFilters((f) => ({ ...f, page: Math.min(meta.last_page, f.page + 1) }))} disabled={meta.current_page === meta.last_page} className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50">Next</button>
          </div>
        </div>
      )}

      {/* Mark paid modal */}
      <AnimatePresence>
        {payingInvoice && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-slate-900/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPayingInvoice(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-1 text-lg font-semibold text-slate-900">Record payment</h3>
                <p className="mb-4 text-xs text-slate-500">{payingInvoice.invoice_number} · ${payingInvoice.total_amount}</p>

                <form onSubmit={handleMarkPaid} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Payment method</label>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900">
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank transfer</option>
                      <option value="stripe">Stripe (recorded manually)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Mark as</label>
                    <select value={payStatus} onChange={(e) => setPayStatus(e.target.value)} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900">
                      <option value="paid">Fully paid</option>
                      <option value="deposit_paid">Deposit paid only</option>
                    </select>
                    <p className="mt-1 text-xs text-slate-500">
                      Fully paid unlocks high-res downloads for the client’s selected photos.
                    </p>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setPayingInvoice(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
                    <button type="submit" disabled={submitting} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60">
                      {submitting ? 'Saving…' : 'Record payment'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}