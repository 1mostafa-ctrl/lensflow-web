// File purpose: admin package CRUD — mobile-friendly header, horizontal table scroll, dark modals.

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'

const emptyForm = {
  title: '', category: 'automotive', description: '',
  base_price: '', deposit_percent: 30, duration_minutes: 90,
  included_photos: 20, turnaround_days: 5, cover_image_path: '',
  is_featured: false, is_active: true,
}

export default function AdminPackages() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [coverFile, setCoverFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)

  useEffect(() => {
    let cancelled = false
    api.get('/admin/packages')
      .then((res) => { if (!cancelled) setPackages(res.data.data || []) })
      .catch((err) => { if (!cancelled) toast.error(err?.response?.data?.message || 'Could not load packages.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  async function refreshPackages() {
    try {
      const res = await api.get('/admin/packages')
      setPackages(res.data.data || [])
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not refresh packages.')
    }
  }

  function openCreate() { setEditing(null); setForm(emptyForm); setCoverFile(null); setShowModal(true) }
  function openEdit(pkg) {
    setEditing(pkg)
    setForm({
      title: pkg.title || '', category: pkg.category || 'automotive',
      description: pkg.description || '', base_price: pkg.base_price ?? '',
      deposit_percent: pkg.deposit_percent ?? 30, duration_minutes: pkg.duration_minutes ?? 90,
      included_photos: pkg.included_photos ?? 20, turnaround_days: pkg.turnaround_days ?? 5,
      cover_image_path: pkg.cover_image_path || '',
      is_featured: Boolean(pkg.is_featured), is_active: Boolean(pkg.is_active),
    })
    setCoverFile(null); setShowModal(true)
  }
  function updateField(field, value) { setForm((f) => ({ ...f, [field]: value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('category', form.category)
      fd.append('description', form.description)
      fd.append('base_price', String(form.base_price))
      fd.append('deposit_percent', String(form.deposit_percent))
      fd.append('duration_minutes', String(form.duration_minutes))
      fd.append('included_photos', String(form.included_photos))
      fd.append('turnaround_days', String(form.turnaround_days))
      if (form.cover_image_path) fd.append('cover_image_path', form.cover_image_path)
      fd.append('is_featured', form.is_featured ? '1' : '0')
      fd.append('is_active', form.is_active ? '1' : '0')
      if (coverFile) fd.append('cover_image', coverFile)

      if (editing) {
        await api.post(`/admin/packages/${editing.id}`, fd)
        toast.success('Package updated.')
      } else {
        await api.post('/admin/packages', fd)
        toast.success('Package created.')
      }
      setShowModal(false)
      await refreshPackages()
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Save failed.'))
    } finally { setSubmitting(false) }
  }

  async function handleDelete(pkg) {
    try {
      const res = await api.delete(`/admin/packages/${pkg.id}`)
      toast.success(res.data.message || 'Package deleted.')
      setConfirmDelete(null)
      await refreshPackages()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Delete failed.')
    }
  }

  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col items-start gap-3 sm:mb-8 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Catalog</div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Packages</h1>
          <p className="mt-1 text-sm text-slate-400">Create, edit, feature, or archive shoot packages.</p>
        </div>
        <button
          onClick={openCreate}
          className="w-full rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] sm:w-auto sm:py-2"
        >
          New package
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-md bg-navy-surface/40 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-lake/20 bg-navy-surface/40 backdrop-blur-xl">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-lake/15 bg-navy/60 font-mono text-[10px] uppercase tracking-wider text-lake">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Deposit</th>
                <th className="px-4 py-3">Photos</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {packages.map((pkg) => (
                  <motion.tr key={pkg.id} initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                    className="border-b border-lake/10 last:border-0">
                    <td className="px-4 py-3 font-medium text-white">
                      {pkg.title}
                      {pkg.is_featured && (
                        <span className="ml-2 rounded-full bg-sun/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sun">Featured</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 capitalize text-slate-400">{pkg.category.replace('_', ' ')}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-300">${pkg.base_price}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-300">{pkg.deposit_percent}%</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-300">{pkg.included_photos}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        pkg.is_active ? 'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25'
                          : 'bg-slate-400/15 text-slate-400 ring-1 ring-slate-400/25'
                      }`}>
                        {pkg.is_active ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button onClick={() => openEdit(pkg)} className="mr-3 text-sm text-lake transition hover:text-white">Edit</button>
                      <button onClick={() => setConfirmDelete(pkg)} className="text-sm text-red-400 transition hover:text-red-300">Delete</button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {packages.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-400">No packages yet.</div>
          )}
        </div>
      )}

      {/* Create/Edit modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy-deep/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setShowModal(false)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-lake/20 bg-navy-surface p-4 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-white">
                    {editing ? 'Edit package' : 'New package'}
                  </h2>
                  <button onClick={() => setShowModal(false)} className="text-sm text-slate-400 transition hover:text-white">Close</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Title</label>
                    <input type="text" value={form.title} onChange={(e) => updateField('title', e.target.value)} required className={inputClass} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Category</label>
                      <select value={form.category} onChange={(e) => updateField('category', e.target.value)} className={inputClass}>
                        <option value="automotive">Automotive</option>
                        <option value="motorcycle">Motorcycle</option>
                        <option value="real_estate">Real Estate</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Base price ($)</label>
                      <input type="number" min="0" step="0.01" value={form.base_price} onChange={(e) => updateField('base_price', e.target.value)} required className={inputClass} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Description</label>
                    <textarea rows={3} value={form.description} onChange={(e) => updateField('description', e.target.value)} required className={inputClass} />
                  </div>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Deposit %</label>
                      <input type="number" min="0" max="100" value={form.deposit_percent} onChange={(e) => updateField('deposit_percent', e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Minutes</label>
                      <input type="number" min="15" value={form.duration_minutes} onChange={(e) => updateField('duration_minutes', e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Photos</label>
                      <input type="number" min="1" value={form.included_photos} onChange={(e) => updateField('included_photos', e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Turnaround</label>
                      <input type="number" min="1" value={form.turnaround_days} onChange={(e) => updateField('turnaround_days', e.target.value)} className={inputClass} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Cover image path</label>
                    <input type="text" value={form.cover_image_path} onChange={(e) => updateField('cover_image_path', e.target.value)}
                      placeholder="https://... or images/packages/file.jpg" className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Or upload cover</label>
                    <input type="file" accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm text-slate-400 file:mr-3 file:rounded-md file:border-0 file:bg-sun file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-navy" />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <label className="flex items-center gap-2 text-sm text-slate-300">
                      <input type="checkbox" checked={form.is_featured} onChange={(e) => updateField('is_featured', e.target.checked)} />
                      Featured
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-300">
                      <input type="checkbox" checked={form.is_active} onChange={(e) => updateField('is_active', e.target.checked)} />
                      Active (visible to clients)
                    </label>
                  </div>
                  <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end sm:gap-3">
                    <button type="button" onClick={() => setShowModal(false)} className="rounded-md border border-lake/30 px-4 py-2.5 text-sm text-slate-300 hover:bg-lake/10 sm:py-2">Cancel</button>
                    <button type="submit" disabled={submitting} className="rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:py-2">
                      {submitting ? 'Saving…' : editing ? 'Save changes' : 'Create package'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy-deep/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmDelete(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="w-full max-w-sm rounded-2xl border border-lake/20 bg-navy-surface p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-2 font-display text-lg font-semibold text-white">Delete package?</h3>
                <p className="mb-4 text-sm text-slate-400">
                  “{confirmDelete.title}” will be removed. If it has historical bookings, it will be archived instead.
                </p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                  <button onClick={() => setConfirmDelete(null)} className="rounded-md border border-lake/30 px-4 py-2.5 text-sm text-slate-300 hover:bg-lake/10 sm:py-2">Cancel</button>
                  <button onClick={() => handleDelete(confirmDelete)} className="rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-[0.98] sm:py-2">Delete</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}