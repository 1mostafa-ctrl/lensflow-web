// File purpose: admin booking detail — mobile-friendly uploader, gallery grid, drawers.

import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import { formatDate, formatTimeRange } from '../../utils/format'

const nextStatuses = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['shoot_completed', 'cancelled'],
  shoot_completed: ['proofs_ready'],
  proofs_ready: ['client_selected'],
  client_selected: ['delivered'],
  delivered: [],
  cancelled: [],
}

export default function AdminBookingDetail() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [unlocking, setUnlocking] = useState(false)
  const [confirmUnlock, setConfirmUnlock] = useState(null)
  const [statusDrawerOpen, setStatusDrawerOpen] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [statusComment, setStatusComment] = useState('')
  const [statusSubmitting, setStatusSubmitting] = useState(false)
  const fileInputRef = useRef(null)

  async function refresh() {
    try {
      const res = await api.get(`/admin/bookings/${id}`)
      setBooking(res.data.data)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not load booking.')
    }
  }

  useEffect(() => {
    let cancelled = false
    api.get(`/admin/bookings/${id}`)
      .then((res) => { if (!cancelled) setBooking(res.data.data) })
      .catch((err) => { if (!cancelled) toast.error(err?.response?.data?.message || 'Could not load booking.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  function addFiles(list) {
    const incoming = Array.from(list).filter((f) => f.type.startsWith('image/'))
    if (incoming.length === 0) return
    setFiles((prev) => [...prev, ...incoming])
  }

  function removeFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleUpload() {
    if (files.length === 0) return
    setUploading(true)
    setUploadProgress(0)
    try {
      const fd = new FormData()
      files.forEach((f) => fd.append('files[]', f))
      await api.post(`/admin/bookings/${id}/media`, fd, {
        onUploadProgress: (e) => {
          if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100))
        },
      })
      toast.success(`${files.length} file(s) uploaded and watermarked.`)
      setFiles([])
      setUploadProgress(null)
      await refresh()
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Upload failed.'))
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(asset) {
    try {
      await api.delete(`/admin/media/${asset.id}`)
      toast.success('Media asset deleted.')
      setConfirmDelete(null)
      await refresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Delete failed.')
    }
  }

  async function handleUnlock(scope) {
    setUnlocking(true)
    try {
      const res = await api.patch(`/admin/bookings/${id}/media/unlock`, { all: scope === 'all' })
      toast.success(`${res.data.data.unlocked_count} asset(s) unlocked.`)
      setConfirmUnlock(null)
      await refresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unlock failed.')
    } finally {
      setUnlocking(false)
    }
  }

  function openStatusDrawer() {
    setNewStatus((nextStatuses[booking.status] || [])[0] || '')
    setStatusComment('')
    setStatusDrawerOpen(true)
  }

  async function submitStatus(e) {
    e.preventDefault()
    if (!newStatus) { toast.error('Choose a status.'); return }
    setStatusSubmitting(true)
    try {
      await api.patch(`/admin/bookings/${booking.id}/status`, { status: newStatus, comment: statusComment || null })
      toast.success('Status updated.')
      setStatusDrawerOpen(false)
      await refresh()
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not update status.'))
    } finally {
      setStatusSubmitting(false)
    }
  }

  const hideIfBroken = (e) => { e.currentTarget.style.display = 'none' }
  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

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
        <Link to="/admin/bookings" className="mt-2 inline-block text-sm font-medium text-sun underline-offset-4 hover:underline">
          Back to all bookings
        </Link>
      </div>
    )
  }

  const invoice = booking.invoice
  const assets = booking.media_assets || []
  const selectedAssets = assets.filter((a) => a.is_selected_by_client)
  const unlockedCount = assets.filter((a) => a.is_unlocked_for_download).length
  const allowedNext = nextStatuses[booking.status] || []

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col items-start gap-3 sm:mb-8 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link to="/admin/bookings" className="text-sm text-lake transition hover:text-white">← All bookings</Link>
          <div className="mt-2 flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {booking.package?.title}
            </h1>
            <StatusBadge status={booking.status} size="md" dark />
          </div>
          <p className="mt-1 font-mono text-sm text-slate-500">{booking.reference_code}</p>
        </div>
        <button
          onClick={openStatusDrawer}
          disabled={allowedNext.length === 0}
          className="w-full rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:py-2"
        >
          Change status
        </button>
      </div>

      {/* Info grid */}
      <div className="mb-5 grid gap-3 sm:mb-6 sm:gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:p-5">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Client</div>
          <div className="text-sm font-medium text-white">{booking.client?.name}</div>
          <div className="text-xs text-slate-500 break-all">{booking.client?.email}</div>
          {booking.client?.company_name && (
            <div className="mt-1 text-xs text-slate-500">{booking.client.company_name}</div>
          )}
        </div>

        <div className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:p-5 md:col-span-2">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Shoot</div>
          <dl className="space-y-1.5 text-sm">
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-slate-500">Date</dt><dd className="text-white">{formatDate(booking.shoot_date)}</dd></div>
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-slate-500">Time</dt><dd className="font-mono text-white">{formatTimeRange(booking.start_time, booking.end_time)}</dd></div>
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-slate-500">Location</dt><dd className="text-white">{booking.location_address}</dd></div>
            {booking.subject_details && Object.entries(booking.subject_details).filter(([, v]) => v).length > 0 && (
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-slate-500">Subject</dt>
                <dd className="text-white">
                  {Object.entries(booking.subject_details).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                </dd>
              </div>
            )}
          </dl>
          {booking.client_notes && (
            <div className="mt-4 border-t border-lake/10 pt-3 text-sm">
              <span className="text-slate-500">Client notes: </span>
              <span className="text-slate-300">{booking.client_notes}</span>
            </div>
          )}
        </div>
      </div>

      {/* Invoice */}
      {invoice && (
        <div className="mb-5 rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:mb-6 sm:p-5">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Invoice</div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="font-mono text-sm text-slate-300">{invoice.invoice_number}</div>
            <div className="text-sm text-slate-300">Total <span className="font-display text-white">${invoice.total_amount}</span></div>
            <div className="text-sm text-slate-300">Deposit <span className="font-mono text-white">${invoice.deposit_amount}</span></div>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              invoice.payment_status === 'paid' ? 'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25'
                : invoice.payment_status === 'deposit_paid' ? 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/25'
                : 'bg-slate-400/15 text-slate-400 ring-1 ring-slate-400/25'
            }`}>
              {invoice.payment_status.replace('_', ' ')}
            </span>
            {invoice.paid_at && (
              <span className="font-mono text-xs text-slate-500">Paid {new Date(invoice.paid_at).toLocaleDateString()}</span>
            )}
          </div>
        </div>
      )}

      {/* Proof uploader */}
      <section className="mb-5 rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:mb-6 sm:p-5">
        <div className="mb-4 flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-lg font-semibold text-white sm:text-xl">Proof uploader</h2>
          <span className="font-mono text-xs text-slate-500">
            {assets.length} uploaded · {selectedAssets.length} picked · {unlockedCount} unlocked
          </span>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}
          onClick={() => fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition sm:p-6 ${
            dragging ? 'border-sun bg-sun/5' : 'border-lake/30 hover:border-lake/60'
          }`}
        >
          <div className="text-sm text-slate-300">Drop images here or tap to choose</div>
          <div className="mt-1 font-mono text-xs text-slate-500">JPEG / PNG / WebP · max 10 MB each</div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
        </div>

        {files.length > 0 && (
          <div className="mt-3 space-y-1">
            {files.map((f, i) => (
              <div key={i} className="flex items-center justify-between rounded-md border border-lake/15 bg-navy/40 px-3 py-1.5 text-sm">
                <span className="truncate font-mono text-slate-300">{f.name}</span>
                <button
                  onClick={() => removeFile(i)}
                  disabled={uploading}
                  className="ml-3 shrink-0 text-xs text-red-400 transition hover:text-red-300 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {uploadProgress !== null && (
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-navy/60">
            <motion.div
              className="h-full bg-sun"
              initial={{ width: 0 }}
              animate={{ width: `${uploadProgress}%` }}
              transition={{ duration: 0.15, ease: 'linear' }}
            />
          </div>
        )}

        {files.length > 0 && (
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="mt-3 w-full rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:py-2"
          >
            {uploading ? `Uploading… ${uploadProgress}%` : `Upload ${files.length} file(s)`}
          </button>
        )}
      </section>

      {/* Media grid */}
      {assets.length > 0 && (
        <section className="mb-5 rounded-2xl border border-lake/20 bg-navy-deep/60 p-4 backdrop-blur-xl sm:mb-6 sm:p-5">
          <div className="mb-4 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <h2 className="font-display text-lg font-semibold text-white sm:text-xl">Proof gallery</h2>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <button
                onClick={() => setConfirmUnlock('selected')}
                disabled={selectedAssets.length === 0 || unlocking}
                className="flex-1 rounded-md border border-lake/30 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-lake/10 disabled:opacity-40 sm:flex-initial"
              >
                Unlock selected ({selectedAssets.length})
              </button>
              <button
                onClick={() => setConfirmUnlock('all')}
                disabled={unlocking}
                className="flex-1 rounded-md border border-lake/30 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-lake/10 disabled:opacity-40 sm:flex-initial"
              >
                Unlock all ({assets.length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
            {assets.map((asset) => (
              <div key={asset.id} className="group relative overflow-hidden rounded-md border border-lake/20 bg-navy">
                <div className="aspect-[4/3] w-full bg-[#030812]">
                  <img
                    src={asset.preview_url}
                    alt={asset.title}
                    loading="lazy"
                    onError={hideIfBroken}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="absolute left-1.5 top-1.5 flex flex-col gap-1 sm:left-2 sm:top-2">
                  {asset.is_selected_by_client && (
                    <span className="rounded-full bg-sun px-1.5 py-0.5 text-[9px] font-bold uppercase text-navy shadow sm:px-2 sm:text-[10px]">♥ Picked</span>
                  )}
                  {asset.is_unlocked_for_download && (
                    <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white shadow sm:px-2 sm:text-[10px]">Unlocked</span>
                  )}
                </div>

                <button
                  onClick={() => setConfirmDelete(asset)}
                  className="absolute right-1.5 top-1.5 rounded-full border border-lake/30 bg-navy/80 px-1.5 py-0.5 text-[11px] text-red-400 backdrop-blur transition hover:bg-navy-surface sm:right-2 sm:top-2 sm:px-2 sm:py-1 sm:text-xs"
                >
                  ✕
                </button>

                {asset.client_retouch_note && (
                  <div className="border-t border-lake/15 bg-sun/10 p-1.5 text-[10px] text-sun sm:p-2 sm:text-xs">
                    <span className="font-medium">Note:</span> {asset.client_retouch_note}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Timeline */}
      {booking.status_logs && booking.status_logs.length > 0 && (
        <section className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:p-5">
          <h2 className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Audit timeline</h2>
          <div className="relative pl-6">
            <motion.div
              className="absolute bottom-2 left-2 top-2 w-px bg-lake/30"
              initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
              style={{ transformOrigin: 'top' }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <ul className="space-y-4">
              {booking.status_logs.map((log) => (
                <li key={log.id} className="relative">
                  <span className="absolute -left-[18px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-navy-deep bg-sun" />
                  <div className="text-sm">
                    <span className="font-medium text-white">
                      {log.from_status ? `${log.from_status.replace('_', ' ')} → ` : ''}{log.to_status.replace('_', ' ')}
                    </span>
                    <span className="ml-2 font-mono text-xs text-slate-500">
                      {new Date(log.created_at).toLocaleString()}
                      {log.changed_by?.name && ` · ${log.changed_by.name}`}
                    </span>
                  </div>
                  {log.comment && <p className="mt-0.5 text-xs text-slate-400">{log.comment}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Delete confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy-deep/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmDelete(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="w-full max-w-sm rounded-2xl border border-lake/20 bg-navy-surface p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-2 font-display text-lg font-semibold text-white">Delete media asset?</h3>
                <p className="mb-4 text-sm text-slate-400">Both the preview and the private original will be removed.</p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                  <button onClick={() => setConfirmDelete(null)} className="rounded-md border border-lake/30 px-4 py-2.5 text-sm text-slate-300 hover:bg-lake/10 sm:py-2">Cancel</button>
                  <button onClick={() => handleDelete(confirmDelete)} className="rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-[0.98] sm:py-2">Delete</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Unlock confirm */}
      <AnimatePresence>
        {confirmUnlock && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy-deep/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmUnlock(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="w-full max-w-sm rounded-2xl border border-lake/20 bg-navy-surface p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-2 font-display text-lg font-semibold text-white">Unlock downloads?</h3>
                <p className="mb-4 text-sm text-slate-400">
                  {confirmUnlock === 'all'
                    ? `This will unlock all ${assets.length} assets for high-resolution download.`
                    : `This will unlock the ${selectedAssets.length} asset(s) the client picked.`}
                </p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                  <button onClick={() => setConfirmUnlock(null)} disabled={unlocking} className="rounded-md border border-lake/30 px-4 py-2.5 text-sm text-slate-300 hover:bg-lake/10 disabled:opacity-60 sm:py-2">Cancel</button>
                  <button onClick={() => handleUnlock(confirmUnlock)} disabled={unlocking} className="rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:py-2">
                    {unlocking ? 'Unlocking…' : 'Unlock'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Status drawer */}
      <AnimatePresence>
        {statusDrawerOpen && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy-deep/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStatusDrawerOpen(false)} />
            <motion.aside className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-lake/20 bg-navy-surface shadow-2xl" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.25, ease: 'easeOut' }}>
              <div className="flex items-center justify-between border-b border-lake/15 px-4 py-4 sm:px-6">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Change status</div>
                  <h2 className="mt-1 font-display text-lg font-semibold text-white">{booking.reference_code}</h2>
                </div>
                <button onClick={() => setStatusDrawerOpen(false)} className="text-sm text-slate-400 transition hover:text-white">Close</button>
              </div>
              <form onSubmit={submitStatus} className="flex flex-1 flex-col overflow-y-auto p-4 sm:p-6">
                <div className="mb-4">
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">Current</div>
                  <StatusBadge status={booking.status} dark />
                </div>
                <div className="mb-4">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">New status</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className={inputClass}>
                    <option value="">— Choose —</option>
                    {allowedNext.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Comment (optional)</label>
                  <textarea rows={3} value={statusComment} onChange={(e) => setStatusComment(e.target.value)} className={inputClass} />
                </div>
                <div className="mt-auto flex flex-col-reverse gap-2 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                  <button type="button" onClick={() => setStatusDrawerOpen(false)} className="rounded-md border border-lake/30 px-4 py-2.5 text-sm text-slate-300 hover:bg-lake/10 sm:py-2">Cancel</button>
                  <button type="submit" disabled={statusSubmitting || !newStatus} className="rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:py-2">
                    {statusSubmitting ? 'Saving…' : 'Update status'}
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