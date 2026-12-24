// File purpose: client booking detail — info, proof gallery, invoice, timeline, selection, Stripe pay.

import { useEffect, useState } from 'react'                            // Hooks.
import { Link, useParams } from 'react-router-dom'                      // Routing.
import { AnimatePresence, motion } from 'framer-motion'                 // Animations + exit presence.
import { toast } from 'react-toastify'                                  // Toasts.
import api from '../../api/client'                                       // Axios instance.
import StatusBadge from '../../components/StatusBadge'                 // Status pill.
import Lightbox from '../../components/Lightbox'                        // Proof viewer.
import StripePaymentModal from '../../components/StripePaymentModal'    // Stripe card modal.
import { downloadAsset, formatDate, formatTimeRange } from '../../utils/format'  // Helpers.

export default function BookingDetail() {                               // Page component.
  const { id } = useParams()                                            // Booking ID from URL.
  const [booking, setBooking] = useState(null)                          // Booking data.
  const [gallery, setGallery] = useState(null)                          // Gallery payload.
  const [loading, setLoading] = useState(true)                          // Initial load flag.
  const [submitting, setSubmitting] = useState(false)                   // Submit selection flag.
  const [lightboxIndex, setLightboxIndex] = useState(null)              // Open lightbox at asset index, or null.
  const [confirmSubmit, setConfirmSubmit] = useState(false)             // Confirm submit modal.
  const [payingInvoice, setPayingInvoice] = useState(null)              // Invoice being paid (null = closed).

  useEffect(() => {                                                     // Runs when `id` changes.
    let cancelled = false
    Promise.all([
      api.get(`/bookings/my/${id}`),
      api.get(`/bookings/${id}/media`).catch(() => ({ data: { data: null } })),
    ])
      .then(([b, g]) => {
        if (cancelled) return
        setBooking(b.data.data)
        setGallery(g.data.data)
      })
      .catch((err) => {
        if (!cancelled) toast.error(err?.response?.data?.message || 'Could not load booking.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [id])

  async function refreshBooking() {                                     // Silent refresh.
    try {
      const [b, g] = await Promise.all([
        api.get(`/bookings/my/${id}`),
        api.get(`/bookings/${id}/media`).catch(() => ({ data: { data: null } })),
      ])
      setBooking(b.data.data)
      setGallery(g.data.data)
    } catch {
      // best-effort silent refresh
    }
  }

  function handleAssetUpdated(updated) {                                // Called from Lightbox after select/note.
    setGallery((g) => {
      if (!g) return g
      const assets = g.assets.map((a) => (a.id === updated.id ? { ...a, ...updated } : a))
      const selectedCount = assets.filter((a) => a.is_selected_by_client).length
      return { ...g, assets, selected_count: selectedCount }
    })
  }

  async function handleSubmitSelection() {                              // Finalize client picks.
    setSubmitting(true)
    try {
      await api.post(`/bookings/${id}/media/submit-selection`)
      toast.success('Selection submitted.')
      setConfirmSubmit(false)
      await refreshBooking()
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not submit selection.'))
    } finally {
      setSubmitting(false)
    }
  }

  function openPay() {                                                  // Open the Stripe modal.
    if (!booking?.invoice) return
    setPayingInvoice(booking.invoice)
  }

  function handlePaySuccess() {                                         // Called by modal after successful payment.
    setPayingInvoice(null)                                              // Close modal.
    refreshBooking()                                                    // Refresh so invoice + unlocks update.
  }

  async function handleDownload(asset) {                                // Download one original.
    try {
      await downloadAsset(asset.id, `${asset.title || 'asset'}.jpg`)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Download failed.')
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
        <div className="h-64 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-slate-600">Booking not found.</p>
        <Link to="/portal/bookings" className="mt-2 inline-block text-sm font-medium text-slate-900 underline">
          Back to my bookings
        </Link>
      </div>
    )
  }

  const invoice = booking.invoice
  const showGallery = gallery && gallery.assets && gallery.assets.length > 0
  const selectedCount = gallery?.selected_count ?? 0
  const includedPhotos = gallery?.included_photos ?? booking.package?.included_photos ?? 0
  const canSelect = booking.status === 'proofs_ready'

  // What to charge next (deposit vs remaining balance)
  const payType = invoice?.payment_status === 'deposit_paid' ? 'full' : 'deposit' // Full if deposit already paid.
  const payAmount = invoice ? (payType === 'full' ? Math.max(0, invoice.total_amount - invoice.deposit_amount) : invoice.deposit_amount) : 0

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/portal/bookings" className="text-sm text-slate-500 hover:text-slate-900">← All bookings</Link>
          <div className="mt-1 flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-slate-900">{booking.package?.title}</h1>
            <StatusBadge status={booking.status} size="md" />
          </div>
          <p className="mt-1 font-mono text-sm text-slate-600">{booking.reference_code}</p>
        </div>
      </div>

      {/* Booking info + invoice */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4 md:col-span-2">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Shoot</h2>
          <dl className="space-y-1 text-sm">
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-slate-500">Date</dt><dd className="text-slate-900">{formatDate(booking.shoot_date)}</dd></div>
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-slate-500">Time</dt><dd className="text-slate-900">{formatTimeRange(booking.start_time, booking.end_time)}</dd></div>
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-slate-500">Location</dt><dd className="text-slate-900">{booking.location_address}</dd></div>
            {booking.subject_details && Object.entries(booking.subject_details).filter(([, v]) => v).length > 0 && (
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-slate-500">Subject</dt>
                <dd className="text-slate-900">
                  {Object.entries(booking.subject_details).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                </dd>
              </div>
            )}
          </dl>
          {booking.client_notes && (
            <div className="mt-3 border-t border-slate-100 pt-3 text-sm">
              <span className="text-slate-500">Your notes: </span>
              <span className="text-slate-700">{booking.client_notes}</span>
            </div>
          )}
        </div>

        {invoice && (
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Invoice</h2>
            <div className="mb-2 font-mono text-xs text-slate-500">{invoice.invoice_number}</div>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Total</dt><dd className="font-medium text-slate-900">${invoice.total_amount}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Deposit</dt><dd className="text-slate-900">${invoice.deposit_amount}</dd></div>
            </dl>
            <div className="mt-3 border-t border-slate-100 pt-3">
              <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                invoice.payment_status === 'paid' ? 'bg-green-100 text-green-800'
                  : invoice.payment_status === 'deposit_paid' ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-600'
              }`}>
                {invoice.payment_status.replace('_', ' ')}
              </span>
              {invoice.payment_status !== 'paid' && (
                <button
                  onClick={openPay}
                  className="mt-3 w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
                >
                  Pay {payType === 'full' ? 'balance' : 'deposit'} ${payAmount}
                </button>
              )}
              {invoice.payment_status === 'paid' && invoice.paid_at && (
                <p className="mt-2 text-xs text-green-700">
                  Paid {new Date(invoice.paid_at).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Proof gallery */}
      {showGallery && (
        <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Proof gallery</h2>
              <p className="text-sm text-slate-500">
                Selected <span className="font-medium text-slate-900">{selectedCount}</span> / {includedPhotos} included
                {canSelect && ' — click a photo to review and select'}
              </p>
            </div>
            {canSelect && selectedCount > 0 && (
              <button
                onClick={() => setConfirmSubmit(true)}
                className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
              >
                Submit selection
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {gallery.assets.map((asset, idx) => (
              <div
                key={asset.id}
                className={`group relative cursor-pointer overflow-hidden rounded-md border-2 transition ${
                  asset.is_selected_by_client ? 'border-rose-500' : 'border-transparent hover:border-slate-300'
                }`}
                onClick={() => setLightboxIndex(idx)}
              >
                <div className="aspect-[4/3] w-full bg-slate-100">
                  <img
                    src={asset.preview_url}
                    alt={asset.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="rotate-[-20deg] text-xs font-bold uppercase tracking-widest text-white/40">
                    Proof
                  </span>
                </div>
                {asset.is_selected_by_client && (
                  <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-sm text-white shadow">
                    ♥
                  </div>
                )}
                {asset.is_unlocked_for_download && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDownload(asset) }}
                    className="absolute bottom-2 right-2 rounded-md bg-emerald-600 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    ↓ HD
                  </button>
                )}
              </div>
            ))}
          </div>

          {canSelect && selectedCount >= includedPhotos && (
            <div className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
              You’ve reached your package limit of {includedPhotos} photos. Unselect one to pick another.
            </div>
          )}
        </section>
      )}

      {/* Status hint when proofs not ready */}
      {!showGallery && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          {booking.status === 'requested' && 'Waiting for the studio to confirm your slot.'}
          {booking.status === 'confirmed' && 'Slot confirmed. We’ll upload your proofs after the shoot.'}
          {booking.status === 'shoot_completed' && 'Shoot completed. Proof uploads coming soon.'}
          {booking.status === 'cancelled' && 'This booking has been cancelled.'}
        </div>
      )}

      {/* Audit timeline */}
      {booking.status_logs && booking.status_logs.length > 0 && (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Timeline</h2>
          <div className="relative pl-6">
            <motion.div
              className="absolute left-2 top-2 bottom-2 w-px bg-slate-200"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              style={{ transformOrigin: 'top' }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <ul className="space-y-4">
              {booking.status_logs.map((log) => (
                <li key={log.id} className="relative">
                  <span className="absolute -left-[18px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-white bg-slate-900" />
                  <div className="text-sm">
                    <span className="font-medium text-slate-900">
                      {log.from_status ? `${log.from_status.replace('_', ' ')} → ` : ''}{log.to_status.replace('_', ' ')}
                    </span>
                    <span className="ml-2 text-xs text-slate-500">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                  {log.comment && <p className="mt-0.5 text-xs text-slate-600">{log.comment}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Confirm submit-selection modal */}
      <AnimatePresence>
        {confirmSubmit && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-slate-900/50"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setConfirmSubmit(false)}
            />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-2 text-lg font-semibold text-slate-900">Submit selection?</h3>
                <p className="mb-4 text-sm text-slate-600">
                  You selected {selectedCount} of {includedPhotos} photos. After submitting, your selection is sent to the studio for retouching.
                </p>
                <div className="flex justify-end gap-3">
                  <button onClick={() => setConfirmSubmit(false)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
                  <button onClick={handleSubmitSelection} disabled={submitting} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60">
                    {submitting ? 'Submitting…' : 'Submit selection'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Lightbox wrapped in AnimatePresence so the close animation plays */}
      <AnimatePresence>
        {lightboxIndex !== null && gallery?.assets?.length > 0 && (
          <Lightbox
            assets={gallery.assets}
            index={lightboxIndex}
            canSelect={canSelect}
            onClose={() => setLightboxIndex(null)}
            onIndexChange={setLightboxIndex}
            onAssetUpdated={handleAssetUpdated}
          />
        )}
      </AnimatePresence>

      {/* Stripe payment modal */}
      <AnimatePresence>
        {payingInvoice && (
          <StripePaymentModal
            invoiceId={payingInvoice.id}
            type={payType}
            amount={payAmount}
            onSuccess={handlePaySuccess}
            onClose={() => setPayingInvoice(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}