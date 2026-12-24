// File purpose: proof-gallery lightbox with keyboard nav, selection + retouch note, download.
// Selection UI is gated by `canSelect` (booking must be in proofs_ready) so users don't hit 403s.

import { useEffect, useState } from 'react'                            // Hooks.
import { motion } from 'framer-motion'                                  // Animations (root is a motion.div).
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../api/client'                                         // Axios instance.
import { downloadAsset } from '../utils/format'                         // Auth-aware download helper.

// Inner sidebar component — remounted per asset (key={asset.id}) so `note` resets naturally.
function LightboxDetails({ asset, canSelect, onAssetUpdated }) {        // Actions panel for one asset.
  const [note, setNote] = useState(asset?.client_retouch_note || '')    // Local note; initialised from prop on mount.
  const [savingNote, setSavingNote] = useState(false)                   // Save-note spinner.
  const [downloading, setDownloading] = useState(false)                 // Download spinner.

  async function toggleSelect() {                                       // Toggle selection flag.
    if (!asset) return                                                  // Safety.
    try {
      const res = await api.patch(`/media/${asset.id}/select`, {        // Same endpoint updates both fields.
        is_selected_by_client: !asset.is_selected_by_client,            // Flip selection.
        client_retouch_note: note || null,                              // Send current note too.
      })
      onAssetUpdated(res.data.data)                                     // Parent updates gallery array.
    } catch (err) {
      const data = err?.response?.data                                   // Error body.
      toast.error(data?.message || 'Could not update selection.')       // Show toast.
    }
  }

  async function saveNote() {                                           // Save retouch note only.
    if (!asset) return                                                  // Safety.
    setSavingNote(true)                                                 // Show spinner.
    try {
      const res = await api.patch(`/media/${asset.id}/select`, {        // Same endpoint.
        is_selected_by_client: asset.is_selected_by_client,             // Keep selection unchanged.
        client_retouch_note: note || null,                              // Save note.
      })
      onAssetUpdated(res.data.data)                                     // Update parent.
      toast.success('Note saved.')                                      // Confirm.
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save note.')
    } finally {
      setSavingNote(false)                                              // Stop spinner.
    }
  }

  async function handleDownload() {                                     // Download original with auth header.
    if (!asset) return
    setDownloading(true)
    try {
      await downloadAsset(asset.id, `${asset.title || 'asset'}.jpg`)    // Trigger browser save.
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Download failed.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="w-full overflow-y-auto border-t border-slate-200 p-4 md:w-80 md:border-l md:border-t-0">
      <h3 className="mb-1 text-base font-medium text-slate-900">{asset?.title || 'Untitled'}</h3>
      <p className="mb-4 text-xs text-slate-500">
        {(asset?.file_size_bytes / 1024).toFixed(0)} KB · #{asset?.sort_order + 1}
      </p>

      {/* Selection UI — only available when the booking is in proofs_ready */}
      {canSelect ? (
        <>
          {/* Select toggle (heart pop animation) */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={toggleSelect}
            className={`mb-4 flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
              asset?.is_selected_by_client
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <span className="text-lg leading-none">{asset?.is_selected_by_client ? '♥' : '♡'}</span>
            {asset?.is_selected_by_client ? 'Selected' : 'Select this photo'}
          </motion.button>

          {/* Retouch note */}
          <label className="mb-1 block text-sm font-medium text-slate-700">Retouch note</label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. brighten the wheels, warm up the sky"
            className="mb-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
          <button
            onClick={saveNote}
            disabled={savingNote}
            className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {savingNote ? 'Saving…' : 'Save note'}
          </button>
        </>
      ) : (
        <div className="mb-4 rounded-md bg-slate-100 px-3 py-2 text-xs text-slate-600">
          Selection is closed for this booking. It opens when the studio marks proofs as ready,
          and closes once you submit your selection.
        </div>
      )}

      {/* Download (only when unlocked) */}
      {asset?.is_unlocked_for_download ? (
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="w-full rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60"
        >
          {downloading ? 'Downloading…' : 'Download original'}
        </button>
      ) : (
        <div className="rounded-md bg-slate-100 px-3 py-2 text-xs text-slate-600">
          High-resolution download unlocks after the invoice is paid.
        </div>
      )}
    </div>
  )
}

export default function Lightbox({ assets, index, canSelect, onClose, onIndexChange, onAssetUpdated }) {
  const asset = assets[index]                                           // Current asset.
  const hasPrev = index > 0                                             // Previous exists?
  const hasNext = index < assets.length - 1                             // Next exists?

  // Keyboard navigation + Escape (no state updates in effect body)
  useEffect(() => {                                                     // Attach listener once per index.
    function handler(e) {                                               // Keydown handler.
      if (e.key === 'Escape') onClose()                                 // Escape → close.
      else if (e.key === 'ArrowLeft' && hasPrev) onIndexChange(index - 1)  // Left → previous.
      else if (e.key === 'ArrowRight' && hasNext) onIndexChange(index + 1) // Right → next.
    }
    window.addEventListener('keydown', handler)                         // Attach.
    return () => window.removeEventListener('keydown', handler)         // Cleanup.
  }, [index, hasPrev, hasNext, onClose, onIndexChange])                 // All used values listed.

  if (!asset) return null                                               // Nothing to show.

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}                                             // Animated by parent AnimatePresence.
      transition={{ duration: 0.2 }}
      onClick={onClose}                                                 // Backdrop click → close.
    >
      <motion.div
        className="relative flex h-full max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg bg-white md:flex-row"
        initial={{ scale: 0.96, opacity: 0 }}                           // Zoom + fade in.
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}                              // Zoom + fade out.
        transition={{ duration: 0.28, ease: 'easeOut' }}                // 0.28s easeOut — per plan.
        onClick={(e) => e.stopPropagation()}                            // Don't close on content click.
      >
        {/* Image area */}
        <div className="relative flex flex-1 items-center justify-center bg-slate-100">
          <motion.img
            key={asset.id}                                              // Re-animate on slide change.
            src={asset.preview_url}
            alt={asset.title || ''}
            className="max-h-full max-w-full object-contain"
            initial={{ opacity: 0 }}                                    // Crossfade between slides.
            animate={{ opacity: 1 }}
            transition={{ duration: 0.28 }}
          />

          {/* Prev arrow */}
          {hasPrev && (
            <button
              onClick={() => onIndexChange(index - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg text-slate-800 shadow hover:bg-white"
              aria-label="Previous"
            >
              ←
            </button>
          )}

          {/* Next arrow */}
          {hasNext && (
            <button
              onClick={() => onIndexChange(index + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg text-slate-800 shadow hover:bg-white"
              aria-label="Next"
            >
              →
            </button>
          )}

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full bg-white/80 px-3 py-1.5 text-sm text-slate-800 shadow hover:bg-white"
          >
            ✕
          </button>

          {/* Progress pill */}
          <div className="absolute left-3 top-3 rounded-full bg-white/80 px-3 py-1 text-xs text-slate-700">
            {index + 1} / {assets.length}
          </div>
        </div>

        {/* Sidebar actions — keyed so state resets when asset changes */}
        <LightboxDetails
          key={asset.id}                                                // Remount per slide → fresh note state.
          asset={asset}
          canSelect={canSelect}
          onAssetUpdated={onAssetUpdated}
        />
      </motion.div>
    </motion.div>
  )
}