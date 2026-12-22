// File purpose: small formatting helpers + authenticated file download.

import api from '../api/client'                                         // Axios instance.

// "2026-12-26" → "Dec 26, 2026"
export function formatDate(iso) {                                       // Pretty date.
  if (!iso) return ''                                                   // Empty input → empty output.
  const d = new Date(iso + 'T00:00:00')                                 // Parse as local midnight.
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })  // e.g. Dec 26, 2026.
}

// "10:00" + "12:30" → "10:00 – 12:30"
export function formatTimeRange(start, end) {                           // Pretty time range.
  if (!start && !end) return ''                                         // Both missing.
  return `${(start || '').slice(0, 5)} – ${(end || '').slice(0, 5)}`    // Slice to HH:MM.
}

// "requested" → "Requested" (status labels)
export function statusLabel(status) {                                   // Human-friendly status.
  const map = {                                                         // Mapping of backend statuses.
    requested: 'Requested',
    confirmed: 'Confirmed',
    shoot_completed: 'Shoot completed',
    proofs_ready: 'Proofs ready',
    client_selected: 'Selection submitted',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  }
  return map[status] || status                                          // Fallback to raw.
}

// Download an asset with the Authorization header (axios blob → browser save)
export async function downloadAsset(assetId, filename) {                // Auth-aware download.
  const res = await api.get(`/media/${assetId}/download`, { responseType: 'blob' })  // Fetch as binary.
  const url = URL.createObjectURL(res.data)                             // Create temporary blob URL.
  const a = document.createElement('a')                                 // Fake anchor element.
  a.href = url                                                          // Point it at the blob.
  a.download = filename || `asset-${assetId}.jpg`                       // Set download filename.
  document.body.appendChild(a)                                          // Must be in DOM for click to work.
  a.click()                                                             // Trigger download.
  a.remove()                                                            // Cleanup anchor.
  setTimeout(() => URL.revokeObjectURL(url), 1000)                      // Free the blob URL after a beat.
}