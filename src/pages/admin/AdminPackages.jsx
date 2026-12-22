// File purpose: admin package management — create, edit, archive/delete packages.

import { useEffect, useState } from 'react'                            // React hooks.
import { AnimatePresence, motion } from 'framer-motion'                 // Modal + row exit animations.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.

const emptyForm = {                                                    // Default form values for a new package.
  title: '',
  category: 'automotive',
  description: '',
  base_price: '',
  deposit_percent: 30,
  duration_minutes: 90,
  included_photos: 20,
  turnaround_days: 5,
  cover_image_path: '',
  is_featured: false,
  is_active: true,
}

export default function AdminPackages() {                              // Admin packages page.
  const [packages, setPackages] = useState([])                         // All packages.
  const [loading, setLoading] = useState(true)                         // Loading flag.
  const [showModal, setShowModal] = useState(false)                    // Modal open/closed.
  const [editing, setEditing] = useState(null)                         // Package being edited (null = create).
  const [form, setForm] = useState(emptyForm)                          // Form fields.
  const [coverFile, setCoverFile] = useState(null)                     // Optional uploaded cover image.
  const [submitting, setSubmitting] = useState(false)                  // Submit in flight.
  const [confirmDelete, setConfirmDelete] = useState(null)             // Package pending delete confirmation.

  // Initial load — inline inside useEffect so no sync setState / missing deps lint errors
  useEffect(() => {                                                    // Runs once on mount.
    let cancelled = false                                              // Unmount guard.
    api.get('/admin/packages')                                         // Fetch all packages (admin endpoint).
      .then((res) => { if (!cancelled) setPackages(res.data.data || []) })
      .catch((err) => { if (!cancelled) toast.error(err?.response?.data?.message || 'Could not load packages.') })
      .finally(() => { if (!cancelled) setLoading(false) })            // Stop loading.
    return () => { cancelled = true }                                  // Cleanup on unmount.
  }, [])

  async function refreshPackages() {                                   // Silent refresh after create/edit/delete.
    try {
      const res = await api.get('/admin/packages')                     // Admin list (includes inactive).
      setPackages(res.data.data || [])                                 // Update table data.
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not refresh packages.')
    }
  }

  function openCreate() {                                              // Open modal in create mode.
    setEditing(null)
    setForm(emptyForm)
    setCoverFile(null)
    setShowModal(true)
  }

  function openEdit(pkg) {                                             // Open modal in edit mode.
    setEditing(pkg)
    setForm({
      title: pkg.title || '',
      category: pkg.category || 'automotive',
      description: pkg.description || '',
      base_price: pkg.base_price ?? '',
      deposit_percent: pkg.deposit_percent ?? 30,
      duration_minutes: pkg.duration_minutes ?? 90,
      included_photos: pkg.included_photos ?? 20,
      turnaround_days: pkg.turnaround_days ?? 5,
      cover_image_path: pkg.cover_image_path || '',
      is_featured: Boolean(pkg.is_featured),
      is_active: Boolean(pkg.is_active),
    })
    setCoverFile(null)
    setShowModal(true)
  }

  function updateField(field, value) {                                 // Update one form field.
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {                                     // Submit create/edit form.
    e.preventDefault()
    setSubmitting(true)
    try {
      const fd = new FormData()                                        // Use FormData so optional image file works.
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
      if (coverFile) fd.append('cover_image', coverFile)               // Attach image file if chosen.

      if (editing) {                                                   // Edit existing package.
        await api.post(`/admin/packages/${editing.id}`, fd)            // Backend uses POST for update.
        toast.success('Package updated.')
      } else {                                                         // Create new package.
        await api.post('/admin/packages', fd)
        toast.success('Package created.')
      }
      setShowModal(false)
      await refreshPackages()                                          // Refresh table.
    } catch (err) {
      const data = err?.response?.data
      const msg = data?.message || 'Save failed.'
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : msg)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(pkg) {                                   // Delete/archive package.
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
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900'

  return (
    <div>
      {/* Header row */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Packages</h1>
          <p className="text-sm text-slate-500">Create, edit, feature, or archive shoot packages.</p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
        >
          New package
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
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
                  <motion.tr
                    key={pkg.id}
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {pkg.title}
                      {pkg.is_featured && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                          Featured
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600">{pkg.category.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-slate-700">${pkg.base_price}</td>
                    <td className="px-4 py-3 text-slate-700">{pkg.deposit_percent}%</td>
                    <td className="px-4 py-3 text-slate-700">{pkg.included_photos}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          pkg.is_active ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {pkg.is_active ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openEdit(pkg)}
                        className="mr-3 text-sm text-slate-600 hover:text-slate-900"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setConfirmDelete(pkg)}
                        className="text-sm text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {packages.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">No packages yet.</div>
          )}
        </div>
      )}

      {/* Create/Edit modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-slate-900/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setShowModal(false)}
            />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editing ? 'Edit package' : 'New package'}
                  </h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-sm text-slate-500 hover:text-slate-900"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => updateField('title', e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
                      <select
                        value={form.category}
                        onChange={(e) => updateField('category', e.target.value)}
                        className={inputClass}
                      >
                        <option value="automotive">Automotive</option>
                        <option value="motorcycle">Motorcycle</option>
                        <option value="real_estate">Real Estate</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Base price ($)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.base_price}
                        onChange={(e) => updateField('base_price', e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => updateField('description', e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Deposit %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={form.deposit_percent}
                        onChange={(e) => updateField('deposit_percent', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Minutes</label>
                      <input
                        type="number"
                        min="15"
                        value={form.duration_minutes}
                        onChange={(e) => updateField('duration_minutes', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Photos</label>
                      <input
                        type="number"
                        min="1"
                        value={form.included_photos}
                        onChange={(e) => updateField('included_photos', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Turnaround days</label>
                      <input
                        type="number"
                        min="1"
                        value={form.turnaround_days}
                        onChange={(e) => updateField('turnaround_days', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Cover image path (optional)
                    </label>
                    <input
                      type="text"
                      value={form.cover_image_path}
                      onChange={(e) => updateField('cover_image_path', e.target.value)}
                      placeholder="images/packages/automotive.jpg or upload below"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Or upload cover image
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm text-slate-600"
                    />
                  </div>

                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={form.is_featured}
                        onChange={(e) => updateField('is_featured', e.target.checked)}
                      />
                      Featured
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={form.is_active}
                        onChange={(e) => updateField('is_active', e.target.checked)}
                      />
                      Active (visible to clients)
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60"
                    >
                      {submitting ? 'Saving…' : editing ? 'Save changes' : 'Create package'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete confirm modal */}
      <AnimatePresence>
        {confirmDelete && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-slate-900/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setConfirmDelete(null)}
            />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
                <h3 className="mb-2 text-lg font-semibold text-slate-900">Delete package?</h3>
                <p className="mb-4 text-sm text-slate-600">
                  “{confirmDelete.title}” will be removed. If it has historical bookings, it will be
                  archived instead.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(confirmDelete)}
                    className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 active:scale-[0.98]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}