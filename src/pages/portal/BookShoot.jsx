// File purpose: book a shoot — pick a date, pick a free slot, fill subject details, submit.

import { useEffect, useState } from 'react'                            // Hooks.
import { Link, useParams } from 'react-router-dom'                      // Routing (no navigate needed).
import { motion } from 'framer-motion'                                  // Motion for the success card.
import { toast } from 'react-toastify'                                  // Toasts.
import api from '../../api/client'                                       // Axios instance.
import { formatDate } from '../../utils/format'                          // Date formatting.

const defaultSubject = (category) => {                                  // Category-aware default subject fields.
  if (category === 'automotive') return { make: '', model: '', color: '' }
  if (category === 'motorcycle') return { make: '', model: '', color: '' }
  if (category === 'real_estate') return { property_type: '', sqft: '', bedrooms: '' }
  return {}
}

export default function BookShoot() {                                   // Booking page.
  const { packageSlug } = useParams()                                   // Optional slug from URL.

  const [packages, setPackages] = useState([])                          // Loaded packages.
  const [packageSlugState, setPackageSlugState] = useState(packageSlug || '')  // Selected slug.
  const [fetchedPkg, setFetchedPkg] = useState(null)                    // Fetched single package (when not in list).
  const [date, setDate] = useState('')                                  // Chosen date YYYY-MM-DD.
  const [slots, setSlots] = useState([])                                // Open slots for date.
  const [startTime, setStartTime] = useState('')                        // Chosen slot start.
  const [location, setLocation] = useState('')                          // Location address.
  const [subjectDetails, setSubjectDetails] = useState({})              // Category-specific details.
  const [clientNotes, setClientNotes] = useState('')                    // Optional notes.
  const [loadingAvailability, setLoadingAvailability] = useState(false) // Fetch flag.
  const [submitting, setSubmitting] = useState(false)                   // Submit flag.
  const [success, setSuccess] = useState(null)                          // Success result.

  // Derive resolved package during render (no state-sync effect)
  const pkg = packages.find((p) => p.slug === packageSlugState)        // Try the loaded list first.
    || (fetchedPkg && fetchedPkg.slug === packageSlugState ? fetchedPkg : null)  // Fallback to fetched one.

  // Load package list once
  useEffect(() => {                                                     // On mount.
    let cancelled = false
    api.get('/packages')                                                // Public list.
      .then((res) => { if (!cancelled) setPackages(res.data.data.items || []) })
      .catch(() => { if (!cancelled) toast.error('Could not load packages.') })
    return () => { cancelled = true }
  }, [])

  // If a slug is selected but not in the list, fetch it
  useEffect(() => {                                                     // Slug change → fetch if needed.
    if (!packageSlugState) return                                       // Nothing selected.
    const inList = packages.some((p) => p.slug === packageSlugState)    // Already loaded?
    if (inList) return                                                  // Skip fetch.
    let cancelled = false
    api.get(`/packages/${packageSlugState}`)                            // Fetch single.
      .then((res) => { if (!cancelled) setFetchedPkg(res.data.data) })
      .catch(() => { if (!cancelled) toast.error('Package not found.') })
    return () => { cancelled = true }
  }, [packageSlugState, packages])

  // Load availability when date + package chosen
  useEffect(() => {                                                     // Date / package change → fetch slots.
    if (!date || !pkg) return                                           // Need both.
    let cancelled = false
    api.get('/bookings/availability', { params: { date, package_id: pkg.id } })
      .then((res) => {                                                  // Success.
        if (cancelled) return
        setSlots(res.data.data.open_slots || [])                        // Free slots.
        setStartTime('')                                                // Clear selection.
      })
      .catch(() => { if (!cancelled) toast.error('Could not load availability.') })
      .finally(() => { if (!cancelled) setLoadingAvailability(false) }) // Stop spinner.
    return () => { cancelled = true }
  }, [date, pkg])

  function handlePackageChange(slug) {                                  // Event handler — safe to setState.
    setPackageSlugState(slug)                                           // Update slug.
    setStartTime('')                                                    // Clear previous slot.
    const chosen = packages.find((p) => p.slug === slug)                // Find category.
    setSubjectDetails(defaultSubject(chosen?.category))                 // Reset subject fields.
  }

  function handleDateChange(value) {                                    // Event handler — safe to setState.
    setDate(value)                                                      // Update date.
    setLoadingAvailability(Boolean(value && pkg))                       // Show spinner if a fetch will run.
  }

  function updateSubject(field, value) {                                // Update one subject field.
    setSubjectDetails((s) => ({ ...s, [field]: value }))
  }

  async function handleSubmit(e) {                                      // Submit booking.
    e.preventDefault()
    if (!pkg || !date || !startTime || !location) {                     // Basic client validation.
      toast.error('Please fill package, date, time, and location.')
      return
    }
    setSubmitting(true)
    try {
      const res = await api.post('/bookings', {                         // POST /bookings.
        package_id: pkg.id,
        shoot_date: date,
        start_time: startTime,
        location_address: location,
        subject_details: subjectDetails,
        client_notes: clientNotes || null,
      })
      setSuccess(res.data.data)                                         // Save booking + invoice.
      toast.success('Booking submitted.')
    } catch (err) {
      const data = err?.response?.data                                   // Error body.
      const msg = data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Booking failed.')
      toast.error(msg)                                                  // 409/422 shown cleanly.
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {                                                        // Success view.
    return (
      <div className="mx-auto max-w-xl py-12">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-8 text-center"
        >
          <motion.svg
            viewBox="0 0 24 24" className="mx-auto mb-4 h-14 w-14 text-emerald-600"
            initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 16 }}
          >
            <circle cx="12" cy="12" r="11" fill="currentColor" opacity="0.12" />
            <path d="M6 12.5l4 4 8-8" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
          <h2 className="mb-1 text-xl font-semibold text-slate-900">Booking submitted</h2>
          <p className="mb-4 text-sm text-slate-600">Reference: <span className="font-mono font-medium">{success.reference_code}</span></p>
          <p className="mb-6 text-sm text-slate-600">
            We’ve generated invoice <span className="font-mono">{success.invoice?.invoice_number}</span> — you’ll get a status email when the studio confirms your slot.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              to={`/portal/bookings/${success.id}`}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 active:scale-[0.98]"
            >
              View booking
            </Link>
            <Link
              to="/portal/bookings"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              All bookings
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-1 text-2xl font-semibold text-slate-900">Book a shoot</h1>
      <p className="mb-6 text-sm text-slate-500">Pick a date and time — we’ll confirm the slot after review.</p>

      {!packageSlug && (
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium text-slate-700">Package</label>
          <select
            value={packageSlugState}
            onChange={(e) => handlePackageChange(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          >
            <option value="">— Choose a package —</option>
            {packages.map((p) => (
              <option key={p.id} value={p.slug}>{p.title} — ${p.base_price}</option>
            ))}
          </select>
        </div>
      )}

      {pkg && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-slate-900">{pkg.title}</div>
              <div className="text-xs text-slate-500">
                {pkg.duration_minutes} min · {pkg.included_photos} photos · {pkg.turnaround_days} day turnaround
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold text-slate-900">${pkg.base_price}</div>
              <div className="text-xs text-slate-500">{pkg.deposit_percent}% deposit</div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-slate-200 bg-white p-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
          <input
            type="date"
            value={date}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => handleDateChange(e.target.value)}
            required
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
          {date && <p className="mt-1 text-xs text-slate-500">Showing slots for {formatDate(date)}</p>}
        </div>

        {date && pkg && (
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Available time slots</label>
            {loadingAvailability && (
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-9 w-32 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
                ))}
              </div>
            )}
            {!loadingAvailability && slots.length === 0 && (
              <div className="rounded-md border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                No open slots on this date. Try another day.
              </div>
            )}
            {!loadingAvailability && slots.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {slots.map((s) => {
                  const isActive = startTime === s.start_time
                  return (
                    <motion.button
                      key={s.start_time}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      animate={isActive ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      onClick={() => setStartTime(s.start_time)}
                      className={`rounded-md border px-3 py-2 text-sm transition ${
                        isActive
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-slate-900'
                      }`}
                    >
                      {s.start_time} – {s.end_time}
                    </motion.button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Location address</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            placeholder="Track, studio, street, or property address"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
        </div>

        {pkg?.category === 'automotive' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Make</label>
              <input type="text" value={subjectDetails.make || ''}
                onChange={(e) => updateSubject('make', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Model</label>
              <input type="text" value={subjectDetails.model || ''}
                onChange={(e) => updateSubject('model', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Color</label>
              <input type="text" value={subjectDetails.color || ''}
                onChange={(e) => updateSubject('color', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
          </div>
        )}
        {pkg?.category === 'motorcycle' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Make</label>
              <input type="text" value={subjectDetails.make || ''}
                onChange={(e) => updateSubject('make', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Model</label>
              <input type="text" value={subjectDetails.model || ''}
                onChange={(e) => updateSubject('model', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Color</label>
              <input type="text" value={subjectDetails.color || ''}
                onChange={(e) => updateSubject('color', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
          </div>
        )}
        {pkg?.category === 'real_estate' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Property type</label>
              <input type="text" value={subjectDetails.property_type || ''}
                onChange={(e) => updateSubject('property_type', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Square feet</label>
              <input type="number" value={subjectDetails.sqft || ''}
                onChange={(e) => updateSubject('sqft', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Bedrooms</label>
              <input type="number" value={subjectDetails.bedrooms || ''}
                onChange={(e) => updateSubject('bedrooms', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Notes (optional)</label>
          <textarea
            rows={3}
            value={clientNotes}
            onChange={(e) => setClientNotes(e.target.value)}
            placeholder="Shot list, access codes, lighting preferences…"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Submitting…' : 'Submit booking request'}
        </button>
      </form>
    </div>
  )
}