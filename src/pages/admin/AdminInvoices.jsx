// File purpose: admin invoices table — mobile-friendly filters, min-width table, dark modal.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'

const statuses = ['unpaid', 'deposit_paid', 'paid', 'refunded']
const statusClasses = {
  unpaid: 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/25',
  deposit_paid: 'bg-blue-400/15 text-blue-300 ring-1 ring-blue-400/25',
  paid: 'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25',
  refunded: 'bg-slate-400/15 text-slate-400 ring-1 ring-slate-400/25',
}
const statusLabels = { unpaid: 'Unpaid', deposit_paid: 'Deposit paid', paid: 'Paid', refunded: 'Refunded' }

export default function AdminInvoices() {
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: '', search: '', page: 1 })
  const [payingInvoice, setPayingInvoice] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [payStatus, setPayStatus] = useState('paid')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    const params = { page: filters.page }
    if (filters.status) params.status = filters.status
    if (filters.search) params.search = filters.search

    api.get('/admin/invoices', { params })
      .then((res) => {
        if (cancelled) return
        setItems(res.data.data.items || [])
        setMeta(res.data.data.meta)
      })
      .catch(() => { if (!cancelled) toast.error('Could not load invoices.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [filters])

  function setFilter(field, value) {
    setFilters((f) => ({ ...f, [field]: value, page: 1 }))
  }

  async function handleMarkPaid(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.patch(`/admin/invoices/${payingInvoice.id}/mark-paid`, {
        payment_method: paymentMethod,
        status: payStatus,
      })
      toast.success('Invoice updated.')
      setPayingInvoice(null)
      setFilters((f) => ({ ...f }))
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not update invoice.'))
    } finally { setSubmitting(false) }
  }

  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Billing</div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Invoices</h1>
        <p className="mt-1 text-sm text-slate-400">Track unpaid balances and record offline payments.</p>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        <input type="text" placeholder="Search invoice / booking / client…" value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)} className={inputClass} />
        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)} className={inputClass}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-md bg-navy-surface/40 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-lake/20 bg-navy-surface/40 backdrop-blur-xl">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-lake/15 bg-navy/60 font-mono text-[10px] uppercase tracking-wider text-lake">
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
                <tr key={inv.id} className="border-b border-lake/10 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400">{inv.invoice_number}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{inv.booking?.client?.name}</div>
                    <div className="text-xs text-slate-500">{inv.booking?.client?.email}</div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {inv.booking?.id ? (
                      <Link to={`/admin/bookings/${inv.booking.id}`} className="font-mono text-xs text-lake transition hover:text-white hover:underline">
                        {inv.booking.reference_code}
                      </Link>
                    ) : '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-300">${inv.total_amount}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-300">${inv.deposit_amount}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClasses[inv.payment_status] || 'bg-slate-400/15 text-slate-400'}`}>
                      {statusLabels[inv.payment_status] || inv.payment_status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {inv.payment_status !== 'paid' ? (
                      <button onClick={() => { setPayingInvoice(inv); setPaymentMethod('cash'); setPayStatus('paid') }}
                        className="text-sm text-lake transition hover:text-white">
                        Mark paid
                      </button>
                    ) : <span className="text-xs text-slate-500">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-400">No invoices match these filters.</div>
          )}
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
          <div>Page {meta.current_page} of {meta.last_page} · {meta.total} total</div>
          <div className="flex gap-2">
            <button onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))} disabled={meta.current_page === 1} className="rounded-md border border-lake/30 px-3 py-1.5 transition hover:bg-lake/10 disabled:opacity-40">Previous</button>
            <button onClick={() => setFilters((f) => ({ ...f, page: Math.min(meta.last_page, f.page + 1) }))} disabled={meta.current_page === meta.last_page} className="rounded-md border border-lake/30 px-3 py-1.5 transition hover:bg-lake/10 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {payingInvoice && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy-deep/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPayingInvoice(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="w-full max-w-sm rounded-2xl border border-lake/20 bg-navy-surface p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-1 font-display text-lg font-semibold text-white">Record payment</h3>
                <p className="mb-4 font-mono text-xs text-slate-500">{payingInvoice.invoice_number} · ${payingInvoice.total_amount}</p>

                <form onSubmit={handleMarkPaid} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Payment method</label>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className={inputClass}>
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank transfer</option>
                      <option value="stripe">Stripe (recorded manually)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Mark as</label>
                    <select value={payStatus} onChange={(e) => setPayStatus(e.target.value)} className={inputClass}>
                      <option value="paid">Fully paid</option>
                      <option value="deposit_paid">Deposit paid only</option>
                    </select>
                    <p className="mt-1 text-xs text-slate-500">
                      Fully paid unlocks high-res downloads for the client’s selected photos.
                    </p>
                  </div>
                  <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end sm:gap-3">
                    <button type="button" onClick={() => setPayingInvoice(null)} className="rounded-md border border-lake/30 px-4 py-2.5 text-sm text-slate-300 hover:bg-lake/10 sm:py-2">Cancel</button>
                    <button type="submit" disabled={submitting} className="rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:py-2">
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