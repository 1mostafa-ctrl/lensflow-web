// File purpose: client booking detail — proof room, invoice, timeline, sticky selection bar, Stripe modal.
// Phase 3 dark skin: #08152C canvas so photos glow, glass panels, Sun Yellow accents.

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import Lightbox from '../../components/Lightbox'
import StripePaymentModal from '../../components/StripePaymentModal'
import { downloadAsset, formatDate, formatTimeRange } from '../../utils/format'

export default function BookingDetail() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [gallery, setGallery] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const [payingInvoice, setPayingInvoice] = useState(null)

  useEffect(() => {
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
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  async function refreshBooking() {
    try {
      const [b, g] = await Promise.all([
        api.get(`/bookings/my/${id}`),
        api.get(`/bookings/${id}/media`).catch(() => ({ data: { data: null } })),
      ])
      setBooking(b.data.data)
      setGallery(g.data.data)
    } catch {
      // best-effort
    }
  }

  function handleAssetUpdated(updated) {
    setGallery((g) => {
      if (!g) return g
      const assets = g.assets.map((a) => (a.id === updated.id ? { ...a, ...updated } : a))
      const selectedCount = assets.filter((a) => a.is_selected_by_client).length
      return { ...g, assets, selected_count: selectedCount }
    })
  }

  async function handleSubmitSelection() {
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

  function openPay() {
    if (!booking?.invoice) return
    setPayingInvoice(booking.invoice)
  }

  function handlePaySuccess() {
    setPayingInvoice(null)
    refreshBooking()
  }

  async function handleDownload(asset) {
    try {
      await downloadAsset(asset.id, `${asset.title || 'asset'}.jpg`)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Download failed.')
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl border border-lake/10 bg-navy-surface/40 motion-reduce:animate-none" />
        <div className="h-64 animate-pulse rounded-2xl border border-lake/10 bg-navy-surface/40 motion-reduce:animate-none" />
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="rounded-2xl border border-dashed border-lake/20 bg-navy/40 p-10 text-center">
        <p className="text-slate-400">Booking not found.</p>
        <Link to="/portal/bookings" className="mt-2 inline-block text-sm font-medium text-sun underline-offset-4 hover:underline">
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

  const payType = invoice?.payment_status === 'deposit_paid' ? 'full' : 'deposit'
  const payAmount = invoice
    ? (payType === 'full' ? Math.max(0, invoice.total_amount - invoice.deposit_amount) : invoice.deposit_amount)
    : 0

  const hideIfBroken = (e) => { e.currentTarget.style.display = 'none' }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <Link to="/portal/bookings" className="text-sm text-lake transition hover:text-white">
          ← All bookings
        </Link>
        <div className="mt-2 flex items-center gap-3">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
            {booking.package?.title}
          </h1>
          <StatusBadge status={booking.status} size="md" dark />
        </div>
        <p className="mt-1 font-mono text-sm text-slate-500">{booking.reference_code}</p>
      </div>

      {/* Info grid: shoot (2 cols) + invoice (1 col) */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {/* Shoot details */}
        <div className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-5 backdrop-blur-xl md:col-span-2">
          <h2 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Shoot</h2>
          <dl className="space-y-1.5 text-sm">
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-slate-500">Date</dt>
              <dd className="text-white">{formatDate(booking.shoot_date)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-slate-500">Time</dt>
              <dd className="font-mono text-white">{formatTimeRange(booking.start_time, booking.end_time)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-slate-500">Location</dt>
              <dd className="text-white">{booking.location_address}</dd>
            </div>
            {booking.subject_details &&
              Object.entries(booking.subject_details).filter(([, v]) => v).length > 0 && (
                <div className="flex gap-2">
                  <dt className="w-24 shrink-0 text-slate-500">Subject</dt>
                  <dd className="text-white">
                    {Object.entries(booking.subject_details)
                      .filter(([, v]) => v)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(' · ')}
                  </dd>
                </div>
              )}
          </dl>
          {booking.client_notes && (
            <div className="mt-4 border-t border-lake/10 pt-3 text-sm">
              <span className="text-slate-500">Your notes: </span>
              <span className="text-slate-300">{booking.client_notes}</span>
            </div>
          )}
        </div>

        {/* Invoice */}
        {invoice && (
          <div className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-5 backdrop-blur-xl">
            <h2 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Invoice</h2>
            <div className="mb-3 font-mono text-xs text-slate-500">{invoice.invoice_number}</div>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Total</dt>
                <dd className="font-display text-lg font-semibold text-white">${invoice.total_amount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Deposit</dt>
                <dd className="font-mono text-slate-300">${invoice.deposit_amount}</dd>
              </div>
            </dl>
            <div className="mt-3 border-t border-lake/10 pt-3">
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  invoice.payment_status === 'paid'
                    ? 'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25'
                    : invoice.payment_status === 'deposit_paid'
                    ? 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/25'
                    : 'bg-slate-400/15 text-slate-400 ring-1 ring-slate-400/25'
                }`}
              >
                {invoice.payment_status.replace('_', ' ')}
              </span>

              {invoice.payment_status !== 'paid' && (
                <button
                  onClick={openPay}
                  className="mt-4 w-full rounded-md bg-sun px-3 py-2 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98]"
                >
                  Pay {payType === 'full' ? 'balance' : 'deposit'} ${payAmount}
                </button>
              )}

              {invoice.payment_status === 'paid' && invoice.paid_at && (
                <p className="mt-2 font-mono text-xs text-emerald-300">
                  Paid {new Date(invoice.paid_at).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── PROOF ROOM ─────────────────────────────── */}
      {showGallery && (
        <section className="mb-6 rounded-2xl border border-lake/20 bg-navy-deep/60 p-5 backdrop-blur-xl">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-white">Proof gallery</h2>
              <p className="mt-1 font-mono text-xs uppercase tracking-wider text-lake">
                {selectedCount} / {includedPhotos} selected
                {canSelect && ' · Click a photo to review'}
              </p>
            </div>
            {canSelect && selectedCount > 0 && (
              <button
                onClick={() => setConfirmSubmit(true)}
                className="hidden rounded-md bg-sun px-4 py-2 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] md:inline-block"
              >
                Submit selection
              </button>
            )}
          </div>

          {/* Proof grid — Sun Yellow ring when selected */}
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {gallery.assets.map((asset, idx) => (
              <div
                key={asset.id}
                className={`group relative cursor-pointer overflow-hidden rounded-lg border-2 transition ${
                  asset.is_selected_by_client
                    ? 'border-sun'
                    : 'border-transparent hover:border-lake/40'
                }`}
                onClick={() => setLightboxIndex(idx)}
              >
                <div className="aspect-[4/3] w-full bg-navy-deep">
                  <img
                    src={asset.preview_url}
                    alt={asset.title}
                    loading="lazy"
                    onError={hideIfBroken}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Diagonal watermark */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="rotate-[-20deg] font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-white/30">
                    LensFlow Proof
                  </span>
                </div>

                {/* Selected heart badge — Sun Yellow */}
                {asset.is_selected_by_client && (
                  <div className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-sun text-sm text-navy shadow-lg">
                    ♥
                  </div>
                )}

                {/* HD download chip */}
                {asset.is_unlocked_for_download && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDownload(asset) }}
                    className="absolute bottom-2 right-2 rounded-md bg-sun px-2 py-1 text-[11px] font-bold text-navy transition hover:bg-sun-hover"
                  >
                    ↓ HD
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Limit reached */}
          {canSelect && selectedCount >= includedPhotos && (
            <div className="mt-4 rounded-md border border-sun/30 bg-sun/10 px-3 py-2 text-xs text-sun">
              You’ve reached your package limit of {includedPhotos} photos. Unselect one to pick another.
            </div>
          )}

          {/* Sticky bottom action bar — visible while scrolling the gallery */}
          {canSelect && (
            <div className="sticky bottom-4 z-10 mt-6">
              <div className="mx-auto flex max-w-md items-center justify-between gap-4 rounded-full border border-lake/20 bg-navy/80 px-5 py-2.5 backdrop-blur-xl shadow-2xl">
                <span className="font-mono text-xs uppercase tracking-wider text-lake">
                  {selectedCount} / {includedPhotos} selected
                </span>
                <button
                  onClick={() => setConfirmSubmit(true)}
                  disabled={selectedCount === 0}
                  className="rounded-full bg-sun px-4 py-1.5 text-xs font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Submit selection
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Status hint when no proofs yet */}
      {!showGallery && (
        <div className="mb-6 rounded-2xl border border-lake/20 bg-navy-surface/40 p-8 text-center text-sm text-slate-400">
          {booking.status === 'requested' && 'Waiting for the studio to confirm your slot.'}
          {booking.status === 'confirmed' && 'Slot confirmed. We’ll upload your proofs after the shoot.'}
          {booking.status === 'shoot_completed' && 'Shoot completed. Proof uploads coming soon.'}
          {booking.status === 'cancelled' && 'This booking has been cancelled.'}
        </div>
      )}

      {/* Audit timeline */}
      {booking.status_logs && booking.status_logs.length > 0 && (
        <section className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-5 backdrop-blur-xl">
          <h2 className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Timeline</h2>
          <div className="relative pl-6">
            <motion.div
              className="absolute bottom-2 left-2 top-2 w-px bg-lake/30"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              style={{ transformOrigin: 'top' }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <ul className="space-y-4">
              {booking.status_logs.map((log) => (
                <li key={log.id} className="relative">
                  <span className="absolute -left-[18px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-navy-deep bg-sun" />
                  <div className="text-sm">
                    <span className="font-medium text-white">
                      {log.from_status ? `${log.from_status.replace('_', ' ')} → ` : ''}
                      {log.to_status.replace('_', ' ')}
                    </span>
                    <span className="ml-2 font-mono text-xs text-slate-500">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                  {log.comment && <p className="mt-0.5 text-xs text-slate-400">{log.comment}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Confirm submit modal */}
      <AnimatePresence>
        {confirmSubmit && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-navy-deep/80"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setConfirmSubmit(false)}
            />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div className="w-full max-w-sm rounded-2xl border border-lake/20 bg-navy-surface p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-2 font-display text-lg font-semibold text-white">Submit selection?</h3>
                <p className="mb-4 text-sm text-slate-400">
                  You selected {selectedCount} of {includedPhotos} photos. After submitting, your selection is sent to the studio for retouching.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setConfirmSubmit(false)}
                    className="rounded-md border border-lake/30 px-4 py-2 text-sm text-slate-300 hover:bg-lake/10"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitSelection}
                    disabled={submitting}
                    className="rounded-md bg-sun px-4 py-2 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60"
                  >
                    {submitting ? 'Submitting…' : 'Submit selection'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Lightbox */}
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

      {/* Stripe modal */}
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