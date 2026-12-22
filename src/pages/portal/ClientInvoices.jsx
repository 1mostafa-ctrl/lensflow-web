// File purpose: client invoice list — shows all invoices for the logged-in client.

import { useEffect, useState } from 'react'                            // Hooks.
import { Link } from 'react-router-dom'                                // Routing.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.

const statusClasses = {                                                 // Tailwind class sets per payment status.
  unpaid: 'bg-amber-100 text-amber-800',                               // Needs payment.
  deposit_paid: 'bg-blue-100 text-blue-800',                           // Deposit done, balance due.
  paid: 'bg-green-100 text-green-800',                                 // Fully paid.
  refunded: 'bg-slate-100 text-slate-600',                             // Refunded.
}

const statusLabels = {                                                  // Human-friendly labels.
  unpaid: 'Unpaid',
  deposit_paid: 'Deposit paid',
  paid: 'Paid',
  refunded: 'Refunded',
}

export default function ClientInvoices() {                              // Page component.
  const [invoices, setInvoices] = useState([])                          // Loaded invoices.
  const [loading, setLoading] = useState(true)                          // Loading flag.

  useEffect(() => {                                                     // Fetch on mount.
    let cancelled = false
    api.get('/invoices/my')                                             // GET /invoices/my
      .then((res) => { if (!cancelled) setInvoices(res.data.data || []) })
      .catch(() => { if (!cancelled) toast.error('Could not load invoices.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Invoices</h1>
        <p className="text-sm text-slate-500">View balances and pay deposits or final amounts.</p>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && invoices.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="mb-3 text-slate-600">No invoices yet.</p>
          <Link to="/packages" className="text-sm font-medium text-slate-900 underline">
            Browse packages
          </Link>
        </div>
      )}

      {/* Invoices list */}
      {!loading && invoices.length > 0 && (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <div
              key={inv.id}
              className="rounded-lg border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-slate-700">{inv.invoice_number}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusClasses[inv.payment_status] || 'bg-slate-100 text-slate-600'}`}>
                      {statusLabels[inv.payment_status] || inv.payment_status}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    Booking <span className="font-mono">{inv.booking?.reference_code}</span>
                    {inv.booking?.shoot_date && ` · ${inv.booking.shoot_date}`}
                  </div>
                  {inv.due_date && inv.payment_status !== 'paid' && (
                    <div className="mt-1 text-xs text-slate-500">Due {inv.due_date}</div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-slate-900">${inv.total_amount}</div>
                  <div className="text-xs text-slate-500">
                    Deposit ${inv.deposit_amount}
                  </div>
                  {inv.booking?.id && (
                    <Link
                      to={`/portal/bookings/${inv.booking.id}`}
                      className="mt-2 inline-block rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
                    >
                      {inv.payment_status === 'paid' ? 'View booking' : 'Open booking to pay'}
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