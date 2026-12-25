// File purpose: proof-gallery lightbox — dark navy screening room, Sun Yellow selection.
// Selection UI gated by `canSelect` (booking must be in proofs_ready).

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../api/client'
import { downloadAsset } from '../utils/format'

function LightboxDetails({ asset, canSelect, onAssetUpdated }) {
  const [note, setNote] = useState(asset?.client_retouch_note || '')
  const [savingNote, setSavingNote] = useState(false)
  const [downloading, setDownloading] = useState(false)

  async function toggleSelect() {
    if (!asset) return
    try {
      const res = await api.patch(`/media/${asset.id}/select`, {
        is_selected_by_client: !asset.is_selected_by_client,
        client_retouch_note: note || null,
      })
      onAssetUpdated(res.data.data)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update selection.')
    }
  }

  async function saveNote() {
    if (!asset) return
    setSavingNote(true)
    try {
      const res = await api.patch(`/media/${asset.id}/select`, {
        is_selected_by_client: asset.is_selected_by_client,
        client_retouch_note: note || null,
      })
      onAssetUpdated(res.data.data)
      toast.success('Note saved.')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save note.')
    } finally {
      setSavingNote(false)
    }
  }

  async function handleDownload() {
    if (!asset) return
    setDownloading(true)
    try {
      await downloadAsset(asset.id, `${asset.title || 'asset'}.jpg`)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Download failed.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="w-full overflow-y-auto border-t border-lake/20 bg-navy-surface p-5 md:w-80 md:border-l md:border-t-0">
      <h3 className="mb-1 font-display text-base font-semibold text-white">{asset?.title || 'Untitled'}</h3>
      <p className="mb-4 font-mono text-xs text-slate-500">
        {(asset?.file_size_bytes / 1024).toFixed(0)} KB · #{asset?.sort_order + 1}
      </p>

      {canSelect ? (
        <>
          {/* Selection toggle — Sun Yellow when selected */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={toggleSelect}
            className={`mb-4 flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${
              asset?.is_selected_by_client
                ? 'bg-sun text-navy hover:bg-sun-hover'
                : 'border border-lake/30 text-white hover:bg-lake/10'
            }`}
          >
            <span className="text-lg leading-none">{asset?.is_selected_by_client ? '♥' : '♡'}</span>
            {asset?.is_selected_by_client ? 'Selected' : 'Select this photo'}
          </motion.button>

          {/* Retouch note */}
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Retouch note
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. brighten the wheels, warm up the sky"
            className="mb-2 w-full rounded-md border border-lake/20 bg-navy/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sun"
          />
          <button
            onClick={saveNote}
            disabled={savingNote}
            className="mb-4 w-full rounded-md border border-lake/30 px-3 py-2 text-sm text-slate-300 hover:bg-lake/10 disabled:opacity-60"
          >
            {savingNote ? 'Saving…' : 'Save note'}
          </button>
        </>
      ) : (
        <div className="mb-4 rounded-md border border-lake/15 bg-navy/60 px-3 py-2 text-xs text-slate-400">
          Selection is closed for this booking. It opens when the studio marks proofs as ready,
          and closes once you submit your selection.
        </div>
      )}

      {/* Download */}
      {asset?.is_unlocked_for_download ? (
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="w-full rounded-md bg-sun px-3 py-2 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60"
        >
          {downloading ? 'Downloading…' : 'Download original'}
        </button>
      ) : (
        <div className="rounded-md border border-lake/15 bg-navy/60 px-3 py-2 text-xs text-slate-400">
          High-resolution download unlocks after the invoice is paid.
        </div>
      )}
    </div>
  )
}

export default function Lightbox({ assets, index, canSelect, onClose, onIndexChange, onAssetUpdated }) {
  const asset = assets[index]
  const hasPrev = index > 0
  const hasNext = index < assets.length - 1

  useEffect(() => {
    function handler(e) {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft' && hasPrev) onIndexChange(index - 1)
      else if (e.key === 'ArrowRight' && hasNext) onIndexChange(index + 1)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [index, hasPrev, hasNext, onClose, onIndexChange])

  if (!asset) return null

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/95 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className="relative flex h-full max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-lake/20 bg-navy shadow-2xl md:flex-row"
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image area — near-black canvas so photos glow */}
        <div className="relative flex flex-1 items-center justify-center bg-[#030812]">
          <motion.img
            key={asset.id}
            src={asset.preview_url}
            alt={asset.title || ''}
            className="max-h-full max-w-full object-contain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.28 }}
          />

          {/* Prev arrow */}
          {hasPrev && (
            <button
              onClick={() => onIndexChange(index - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-lake/30 bg-navy/80 px-3 py-2 text-lg text-lake backdrop-blur hover:bg-navy-surface"
              aria-label="Previous"
            >
              ←
            </button>
          )}

          {/* Next arrow */}
          {hasNext && (
            <button
              onClick={() => onIndexChange(index + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-lake/30 bg-navy/80 px-3 py-2 text-lg text-lake backdrop-blur hover:bg-navy-surface"
              aria-label="Next"
            >
              →
            </button>
          )}

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full border border-lake/30 bg-navy/80 px-3 py-1.5 text-sm text-lake backdrop-blur hover:bg-navy-surface"
          >
            ✕
          </button>

          {/* Counter pill */}
          <div className="absolute left-3 top-3 rounded-full border border-lake/30 bg-navy/80 px-3 py-1 font-mono text-xs text-lake backdrop-blur">
            {index + 1} / {assets.length}
          </div>
        </div>

        <LightboxDetails
          key={asset.id}
          asset={asset}
          canSelect={canSelect}
          onAssetUpdated={onAssetUpdated}
        />
      </motion.div>
    </motion.div>
  )
}