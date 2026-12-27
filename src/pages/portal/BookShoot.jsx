// File purpose: book a shoot — dark form, Sun Yellow selected slot, mobile-responsive success card.

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'
import { formatDate } from '../../utils/format'

const defaultSubject = (category) => {
  if (category === 'automotive') return { make: '', model: '', color: '' }
  if (category === 'motorcycle') return { make: '', model: '', color: '' }
  if (category === 'real_estate') return { property_type: '', sqft: '', bedrooms: '' }
  return {}
}

export default function BookShoot() {
  const { packageSlug } = useParams()

  const [packages, setPackages] = useState([])
  const [packageSlugState, setPackageSlugState] = useState(packageSlug || '')
  const [fetchedPkg, setFetchedPkg] = useState(null)
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState([])
  const [startTime, setStartTime] = useState('')
  const [location, setLocation] = useState('')
  const [subjectDetails, setSubjectDetails] = useState({})
  const [clientNotes, setClientNotes] = useState('')
  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(null)

  const pkg = packages.find((p) => p.slug === packageSlugState)
    || (fetchedPkg && fetchedPkg.slug === packageSlugState ? fetchedPkg : null)

  useEffect(() => {
    let cancelled = false
    api.get('/packages')
      .then((res) => { if (!cancelled) setPackages(res.data.data.items || []) })
      .catch(() => { if (!cancelled) toast.error('Could not load packages.') })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!packageSlugState) return
    const inList = packages.some((p) => p.slug === packageSlugState)
    if (inList) return
    let cancelled = false
    api.get(`/packages/${packageSlugState}`)
      .then((res) => { if (!cancelled) setFetchedPkg(res.data.data) })
      .catch(() => { if (!cancelled) toast.error('Package not found.') })
    return () => { cancelled = true }
  }, [packageSlugState, packages])

  useEffect(() => {
    if (!date || !pkg) return
    let cancelled = false
    api.get('/bookings/availability', { params: { date, package_id: pkg.id } })
      .then((res) => {
        if (cancelled) return
        setSlots(res.data.data.open_slots || [])
        setStartTime('')
      })
      .catch(() => { if (!cancelled) toast.error('Could not load availability.') })
      .finally(() => { if (!cancelled) setLoadingAvailability(false) })
    return () => { cancelled = true }
  }, [date, pkg])

  function handlePackageChange(slug) {
    setPackageSlugState(slug)
    setStartTime('')
    const chosen = packages.find((p) => p.slug === slug)
    setSubjectDetails(defaultSubject(chosen?.category))
  }

  function handleDateChange(value) {
    setDate(value)
    setLoadingAvailability(Boolean(value && pkg))
  }

  function updateSubject(field, value) {
    setSubjectDetails((s) => ({ ...s, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!pkg || !date || !startTime || !location) {
      toast.error('Please fill package, date, time, and location.')
      return
    }
    setSubmitting(true)
    try {
      const res = await api.post('/bookings', {
        package_id: pkg.id,
        shoot_date: date,
        start_time: startTime,
        location_address: location,
        subject_details: subjectDetails,
        client_notes: clientNotes || null,
      })
      setSuccess(res.data.data)
      toast.success('Booking submitted.')
    } catch (err) {
      const data = err?.response?.data
      const msg = data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Booking failed.')
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy-surface/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

  if (success) {
    return (
      <div className="mx-auto max-w-xl py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="rounded-2xl border border-sun/30 bg-sun/5 p-6 text-center backdrop-blur-xl sm:p-8"
        >
          <motion.svg
            viewBox="0 0 24 24" className="mx-auto mb-4 h-12 w-12 text-sun sm:h-14 sm:w-14"
            initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 16 }}
          >
            <circle cx="12" cy="12" r="11" fill="currentColor" opacity="0.15" />
            <path d="M6 12.5l4 4 8-8" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
          <h2 className="mb-1 font-display text-xl font-semibold text-white sm:text-2xl">Booking submitted</h2>
          <p className="mb-4 font-mono text-xs text-slate-400 sm:text-sm">
            Reference <span className="text-white">{success.reference_code}</span>
          </p>
          <p className="mb-6 text-xs text-slate-400 sm:text-sm">
            Invoice <span className="font-mono text-slate-300">{success.invoice?.invoice_number}</span> generated — you’ll get a status email when the studio confirms your slot.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center sm:gap-3">
            <Link to={`/portal/bookings/${success.id}`} className="rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] sm:py-2">
              View booking
            </Link>
            <Link to="/portal/bookings" className="rounded-md border border-lake/30 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-lake/10 sm:py-2">
              All bookings
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 sm:mb-8">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Book</div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Book a shoot</h1>
        <p className="mt-1 text-sm text-slate-400">Pick a date and time — we confirm the slot after review.</p>
      </div>

      {!packageSlug && (
        <div className="mb-4">
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Package</label>
          <select
            value={packageSlugState}
            onChange={(e) => handlePackageChange(e.target.value)}
            className={inputClass}
          >
            <option value="">— Choose a package —</option>
            {packages.map((p) => (
              <option key={p.id} value={p.slug}>{p.title} — ${p.base_price}</option>
            ))}
          </select>
        </div>
      )}

      {pkg && (
        <div className="mb-5 rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:mb-6 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-display text-base font-semibold text-white sm:text-lg">{pkg.title}</div>
              <div className="mt-1 font-mono text-xs text-slate-500">
                {pkg.duration_minutes} min · {pkg.included_photos} photos · {pkg.turnaround_days}d turnaround
              </div>
            </div>
            <div className="text-right">
              <div className="font-display text-xl font-semibold text-white sm:text-2xl">${pkg.base_price}</div>
              <div className="text-xs text-slate-500">{pkg.deposit_percent}% deposit</div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:space-y-6 sm:p-6">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Date</label>
          <input
            type="date"
            value={date}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => handleDateChange(e.target.value)}
            required
            className={inputClass}
          />
          {date && <p className="mt-1 text-xs text-slate-500">Showing slots for {formatDate(date)}</p>}
        </div>

        {date && pkg && (
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-slate-400">Available slots</label>
            {loadingAvailability && (
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-9 w-28 animate-pulse rounded-md bg-navy/60 motion-reduce:animate-none sm:w-32" />
                ))}
              </div>
            )}
            {!loadingAvailability && slots.length === 0 && (
              <div className="rounded-md border border-dashed border-lake/20 p-4 text-sm text-slate-400">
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
                      className={`rounded-md border px-3 py-2.5 font-mono text-sm transition sm:py-2 ${
                        isActive
                          ? 'border-sun bg-sun text-navy'
                          : 'border-lake/30 bg-navy/40 text-slate-200 hover:border-lake hover:bg-navy'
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
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Location address</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            placeholder="Track, studio, street, or property address"
            className={inputClass}
          />
        </div>

        {pkg?.category === 'automotive' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {['make', 'model', 'color'].map((field) => (
              <div key={field}>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400 capitalize">{field}</label>
                <input
                  type="text"
                  value={subjectDetails[field] || ''}
                  onChange={(e) => updateSubject(field, e.target.value)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        )}

        {pkg?.category === 'motorcycle' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {['make', 'model', 'color'].map((field) => (
              <div key={field}>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400 capitalize">{field}</label>
                <input
                  type="text"
                  value={subjectDetails[field] || ''}
                  onChange={(e) => updateSubject(field, e.target.value)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        )}

        {pkg?.category === 'real_estate' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Property type</label>
              <input type="text" value={subjectDetails.property_type || ''}
                onChange={(e) => updateSubject('property_type', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Square feet</label>
              <input type="number" value={subjectDetails.sqft || ''}
                onChange={(e) => updateSubject('sqft', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Bedrooms</label>
              <input type="number" value={subjectDetails.bedrooms || ''}
                onChange={(e) => updateSubject('bedrooms', e.target.value)} className={inputClass} />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Notes (optional)</label>
          <textarea
            rows={3}
            value={clientNotes}
            onChange={(e) => setClientNotes(e.target.value)}
            placeholder="Shot list, access codes, lighting preferences…"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-sun px-4 py-3 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:py-2.5"
        >
          {submitting ? 'Submitting…' : 'Submit booking request'}
        </button>
      </form>
    </div>
  )
}