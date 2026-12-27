// File purpose: client invoice list — mobile-friendly header/cards.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../../api/client'

const statusClasses = {
  unpaid:        'bg-amber-400/15  text-amber-300  ring-1 ring-amber-400/25',
  deposit_paid:  'bg-blue-400/15   text-blue-300   ring-1 ring-blue-400/25',
  paid:          'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25',
  refunded:      'bg-slate-400/15  text-slate-400  ring-1 ring-slate-400/25',
}
const statusLabels = { unpaid: 'Unpaid', deposit_paid: 'Deposit paid', paid: 'Paid', refunded: 'Refunded' }

export default function ClientInvoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    api.get('/invoices/my')
      .then((res) => { if (!cancelled) setInvoices(res.data.data || []) })
      .catch(() => { if (!cancelled) toast.error('Could not load invoices.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Billing</div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Invoices</h1>
        <p className="mt-1 text-sm text-slate-400">Track balances, deposit status, and paid receipts.</p>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl border border-lake/10 bg-navy-surface/40 motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {!loading && invoices.length === 0 && (
        <div className="rounded-2xl border border-dashed border-lake/20 bg-navy/40 p-10 text-center">
          <p className="mb-3 text-slate-400">No invoices yet.</p>
          <Link to="/packages" className="text-sm font-medium text-sun underline-offset-4 hover:underline">
            Browse packages
          </Link>
        </div>
      )}

      {!loading && invoices.length > 0 && (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <div
              key={inv.id}
              className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-lake/40 sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{inv.invoice_number}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClasses[inv.payment_status] || 'bg-slate-400/15 text-slate-400'}`}>
                      {statusLabels[inv.payment_status] || inv.payment_status}
                    </span>
                  </div>
                  <div className="text-sm text-slate-400">
                    Booking <span className="font-mono text-slate-300">{inv.booking?.reference_code}</span>
                    {inv.booking?.shoot_date && ` · ${inv.booking.shoot_date}`}
                  </div>
                  {inv.due_date && inv.payment_status !== 'paid' && (
                    <div className="mt-1 font-mono text-xs text-amber-300">Due {inv.due_date}</div>
                  )}
                </div>
                <div className="flex items-center justify-between sm:block sm:text-right">
                  <div>
                    <div className="font-display text-xl font-semibold text-white sm:text-2xl">${inv.total_amount}</div>
                    <div className="font-mono text-xs text-slate-500">Deposit ${inv.deposit_amount}</div>
                  </div>
                  {inv.booking?.id && (
                    <Link
                      to={`/portal/bookings/${inv.booking.id}`}
                      className="rounded-md bg-sun px-3 py-1.5 text-xs font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] sm:mt-3 sm:inline-block"
                    >
                      {inv.payment_status === 'paid' ? 'View booking' : 'Open to pay'}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}