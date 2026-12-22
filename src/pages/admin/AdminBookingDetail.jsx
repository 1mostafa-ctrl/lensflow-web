// File purpose: admin booking detail — brief, proof uploader, media grid, unlock toggle, timeline.

import { useEffect, useRef, useState } from 'react'                    // Hooks.
import { Link, useParams } from 'react-router-dom'                      // Routing.
import { AnimatePresence, motion } from 'framer-motion'                 // Modal + exit animations.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.
import StatusBadge from '../../components/StatusBadge'                 // Status pill.
import { formatDate, formatTimeRange } from '../../utils/format'       // Helpers.

const nextStatuses = {                                                 // Allowed transitions (mirror of backend).
  requested: ['confirmed', 'cancelled'],
  confirmed: ['shoot_completed', 'cancelled'],
  shoot_completed: ['proofs_ready'],
  proofs_ready: ['client_selected'],
  client_selected: ['delivered'],
  delivered: [],
  cancelled: [],
}

export default function AdminBookingDetail() {                         // Page component.
  const { id } = useParams()                                            // Booking ID.
  const [booking, setBooking] = useState(null)                          // Booking data.
  const [loading, setLoading] = useState(true)                          // Loading flag.
  const [files, setFiles] = useState([])                                // Files queued for upload.
  const [dragging, setDragging] = useState(false)                       // Drag hover state.
  const [uploadProgress, setUploadProgress] = useState(null)            // Upload progress percentage (null = idle).
  const [uploading, setUploading] = useState(false)                     // Uploading flag.
  const [confirmDelete, setConfirmDelete] = useState(null)              // Asset pending delete.
  const [unlocking, setUnlocking] = useState(false)                     // Unlock toggle spinner.
  const [confirmUnlock, setConfirmUnlock] = useState(null)              // Unlock confirmation modal ("selected" or "all").
  const [statusDrawerOpen, setStatusDrawerOpen] = useState(false)       // Status drawer.
  const [newStatus, setNewStatus] = useState('')                        // New status in drawer.
  const [statusComment, setStatusComment] = useState('')                // Comment in drawer.
  const [statusSubmitting, setStatusSubmitting] = useState(false)       // Status submit flag.
  const fileInputRef = useRef(null)                                     // Hidden file input.

  async function refresh() {                                            // Silent refresh.
    try {
      const res = await api.get(`/admin/bookings/${id}`)
      setBooking(res.data.data)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not load booking.')
    }
  }

  useEffect(() => {                                                     // Initial fetch.
    let cancelled = false
    api.get(`/admin/bookings/${id}`)
      .then((res) => { if (!cancelled) setBooking(res.data.data) })
      .catch((err) => { if (!cancelled) toast.error(err?.response?.data?.message || 'Could not load booking.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  function addFiles(list) {                                             // Add files to upload queue.
    const incoming = Array.from(list).filter((f) => f.type.startsWith('image/'))  // Only images.
    if (incoming.length === 0) return
    setFiles((prev) => [...prev, ...incoming])                          // Append to queue.
  }

  function removeFile(index) {                                          // Remove one queued file.
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleUpload() {                                       // Upload the queue.
    if (files.length === 0) return
    setUploading(true)
    setUploadProgress(0)
    try {
      const fd = new FormData()                                         // Multipart form.
      files.forEach((f) => fd.append('files[]', f))                     // Attach all files.
      await api.post(`/admin/bookings/${id}/media`, fd, {               // POST multipart.
        onUploadProgress: (e) => {                                      // Track progress.
          if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100))
        },
      })
      toast.success(`${files.length} file(s) uploaded and watermarked.`)
      setFiles([])                                                      // Clear queue.
      setUploadProgress(null)                                           // Reset bar.
      await refresh()                                                   // Refresh booking + media.
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Upload failed.'))
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(asset) {                                  // Delete one media asset.
    try {
      await api.delete(`/admin/media/${asset.id}`)                      // DELETE endpoint.
      toast.success('Media asset deleted.')
      setConfirmDelete(null)
      await refresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Delete failed.')
    }
  }

  async function handleUnlock(scope) {                                  // Unlock downloads.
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

  function openStatusDrawer() {                                         // Open status drawer.
    setNewStatus((nextStatuses[booking.status] || [])[0] || '')         // Preselect first allowed.
    setStatusComment('')
    setStatusDrawerOpen(true)
  }

  async function submitStatus(e) {                                      // Apply status transition.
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

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
        <div className="h-64 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
      </div>
    )
  }

  if (!booking) {                                                       // Not found.
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-slate-600">Booking not found.</p>
        <Link to="/admin/bookings" className="mt-2 inline-block text-sm font-medium text-slate-900 underline">
          Back to all bookings
        </Link>
      </div>
    )
  }

  const invoice = booking.invoice                                       // Shortcut.
  const assets = booking.media_assets || []                             // Gallery.
  const selectedAssets = assets.filter((a) => a.is_selected_by_client)  // Client picks.
  const unlockedCount = assets.filter((a) => a.is_unlocked_for_download).length  // Unlocked count.
  const allowedNext = nextStatuses[booking.status] || []                // Allowed transitions.

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/admin/bookings" className="text-sm text-slate-500 hover:text-slate-900">← All bookings</Link>
          <div className="mt-1 flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-slate-900">{booking.package?.title}</h1>
            <StatusBadge status={booking.status} size="md" />
          </div>
          <p className="mt-1 font-mono text-sm text-slate-600">{booking.reference_code}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openStatusDrawer}
            disabled={allowedNext.length === 0}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60"
          >
            Change status
          </button>
        </div>
      </div>

      {/* Info grid */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {/* Client */}
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Client</h2>
          <div className="text-sm font-medium text-slate-900">{booking.client?.name}</div>
          <div className="text-xs text-slate-500">{booking.client?.email}</div>
          {booking.client?.company_name && (
            <div className="mt-1 text-xs text-slate-500">{booking.client.company_name}</div>
          )}
        </div>

        {/* Shoot */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 md:col-span-2">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Shoot</h2>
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
              <span className="text-slate-500">Client notes: </span>
              <span className="text-slate-700">{booking.client_notes}</span>
            </div>
          )}
        </div>
      </div>

      {/* Invoice */}
      {invoice && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Invoice</h2>
          <div className="flex flex-wrap items-center gap-4">
            <div className="font-mono text-sm text-slate-700">{invoice.invoice_number}</div>
            <div className="text-sm text-slate-700">Total ${invoice.total_amount}</div>
            <div className="text-sm text-slate-700">Deposit ${invoice.deposit_amount}</div>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              invoice.payment_status === 'paid' ? 'bg-green-100 text-green-800'
                : invoice.payment_status === 'deposit_paid' ? 'bg-amber-100 text-amber-800'
                : 'bg-slate-100 text-slate-600'
            }`}>
              {invoice.payment_status.replace('_', ' ')}
            </span>
            {invoice.paid_at && (
              <span className="text-xs text-slate-500">Paid {new Date(invoice.paid_at).toLocaleDateString()}</span>
            )}
          </div>
        </div>
      )}

      {/* Proof uploader */}
      <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Proof uploader</h2>
          <span className="text-xs text-slate-500">
            {assets.length} uploaded · {selectedAssets.length} selected by client · {unlockedCount} unlocked
          </span>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}
          onClick={() => fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition ${
            dragging ? 'border-slate-900 bg-slate-50' : 'border-slate-300 hover:border-slate-400'
          }`}
        >
          <div className="text-sm text-slate-600">Drop images here or click to choose</div>
          <div className="mt-1 text-xs text-slate-500">JPEG / PNG / WebP · max 10 MB each</div>
          <input
            ref={fileInputRef}
            type="file" multiple accept="image/*"
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
        </div>

        {/* Queued files */}
        {files.length > 0 && (
          <div className="mt-3 space-y-1">
            {files.map((f, i) => (
              <div key={i} className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 px-3 py-1.5 text-sm">
                <span className="truncate text-slate-700">{f.name}</span>
                <button
                  onClick={() => removeFile(i)}
                  disabled={uploading}
                  className="ml-3 text-xs text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Progress bar */}
        {uploadProgress !== null && (
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <motion.div
              className="h-full bg-slate-900"
              initial={{ width: 0 }}
              animate={{ width: `${uploadProgress}%` }}
              transition={{ duration: 0.15, ease: 'linear' }}              // Smooth progress fill.
            />
          </div>
        )}

        {/* Upload button */}
        {files.length > 0 && (
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60"
          >
            {uploading ? `Uploading… ${uploadProgress}%` : `Upload ${files.length} file(s)`}
          </button>
        )}
      </section>

      {/* Media grid */}
      {assets.length > 0 && (
        <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">Proof gallery</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmUnlock('selected')}
                disabled={selectedAssets.length === 0 || unlocking}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Unlock selected ({selectedAssets.length})
              </button>
              <button
                onClick={() => setConfirmUnlock('all')}
                disabled={unlocking}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Unlock all ({assets.length})
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {assets.map((asset) => (
              <div key={asset.id} className="group relative overflow-hidden rounded-md border border-slate-200">
                <div className="aspect-[4/3] w-full bg-slate-100">
                  <img src={asset.preview_url} alt={asset.title} loading="lazy" className="h-full w-full object-cover" />
                </div>

                {/* Badges */}
                <div className="absolute left-2 top-2 flex flex-col gap-1">
                  {asset.is_selected_by_client && (
                    <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white shadow">♥ Picked</span>
                  )}
                  {asset.is_unlocked_for_download && (
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white shadow">Unlocked</span>
                  )}
                </div>

                {/* Delete */}
                <button
                  onClick={() => setConfirmDelete(asset)}
                  className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-xs text-red-600 shadow hover:bg-white"
                >
                  ✕
                </button>

                {/* Retouch note */}
                {asset.client_retouch_note && (
                  <div className="border-t border-slate-100 bg-amber-50 p-2 text-xs text-amber-900">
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
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Audit timeline</h2>
          <div className="relative pl-6">
            <motion.div
              className="absolute left-2 top-2 bottom-2 w-px bg-slate-200"
              initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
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
                      {log.changed_by?.name && ` · ${log.changed_by.name}`}
                    </span>
                  </div>
                  {log.comment && <p className="mt-0.5 text-xs text-slate-600">{log.comment}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Delete confirm modal */}
      <AnimatePresence>
        {confirmDelete && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-slate-900/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmDelete(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-2 text-lg font-semibold text-slate-900">Delete media asset?</h3>
                <p className="mb-4 text-sm text-slate-600">Both the preview and the private original will be removed.</p>
                <div className="flex justify-end gap-3">
                  <button onClick={() => setConfirmDelete(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
                  <button onClick={() => handleDelete(confirmDelete)} className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 active:scale-[0.98]">Delete</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Unlock confirm modal */}
      <AnimatePresence>
        {confirmUnlock && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-slate-900/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmUnlock(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-2 text-lg font-semibold text-slate-900">Unlock downloads?</h3>
                <p className="mb-4 text-sm text-slate-600">
                  {confirmUnlock === 'all'
                    ? `This will unlock all ${assets.length} assets for high-resolution download.`
                    : `This will unlock the ${selectedAssets.length} asset(s) the client picked.`}
                </p>
                <div className="flex justify-end gap-3">
                  <button onClick={() => setConfirmUnlock(null)} disabled={unlocking} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60">Cancel</button>
                  <button onClick={() => handleUnlock(confirmUnlock)} disabled={unlocking} className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60">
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
            <motion.div className="fixed inset-0 z-40 bg-slate-900/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStatusDrawerOpen(false)} />
            <motion.aside className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-xl" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.25, ease: 'easeOut' }}>
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-slate-900">Change status</h2>
                <button onClick={() => setStatusDrawerOpen(false)} className="text-sm text-slate-500 hover:text-slate-900">Close</button>
              </div>
              <form onSubmit={submitStatus} className="flex flex-1 flex-col overflow-y-auto p-6">
                <div className="mb-4">
                  <div className="text-xs uppercase tracking-wide text-slate-500">Current status</div>
                  <div className="mt-1"><StatusBadge status={booking.status} /></div>
                </div>
                <div className="mb-4">
                  <label className="mb-1 block text-sm font-medium text-slate-700">New status</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900">
                    <option value="">— Choose —</option>
                    {allowedNext.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="mb-1 block text-sm font-medium text-slate-700">Comment (optional)</label>
                  <textarea rows={3} value={statusComment} onChange={(e) => setStatusComment(e.target.value)} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
                </div>
                <div className="mt-auto flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setStatusDrawerOpen(false)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
                  <button type="submit" disabled={statusSubmitting || !newStatus} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60">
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