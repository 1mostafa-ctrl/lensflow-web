// File purpose: admin clients directory — filter, search, create user modal.

import { useEffect, useState } from 'react'                            // Hooks.
import { AnimatePresence, motion } from 'framer-motion'                 // Modal animations.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.

const emptyForm = { name: '', email: '', password: '', role: 'client', phone: '', company_name: '' }

export default function AdminUsers() {                                 // Page component.
  const [items, setItems] = useState([])                               // Users list.
  const [meta, setMeta] = useState(null)                               // Pagination meta.
  const [loading, setLoading] = useState(true)                         // Loading flag.
  const [filters, setFilters] = useState({ search: '', role: '', page: 1 }) // Active filters.
  const [showModal, setShowModal] = useState(false)                    // Create modal.
  const [form, setForm] = useState(emptyForm)                          // Create form fields.
  const [submitting, setSubmitting] = useState(false)                  // Submit flag.

  useEffect(() => {                                                     // Fetch when filters change.
    let cancelled = false
    const params = { page: filters.page }                               // Build query.
    if (filters.search) params.search = filters.search
    if (filters.role) params.role = filters.role

    api.get('/admin/users', { params })                                 // GET /admin/users
      .then((res) => {
        if (cancelled) return
        setItems(res.data.data.items || [])
        setMeta(res.data.data.meta)
      })
      .catch(() => { if (!cancelled) toast.error('Could not load users.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [filters])

  function setFilter(field, value) {                                    // Update one filter (resets page).
    setFilters((f) => ({ ...f, [field]: value, page: 1 }))
  }

  function updateField(field, value) {                                  // Update one form field.
    setForm((f) => ({ ...f, [field]: value }))
  }

  function openCreate() {                                               // Reset form and open modal.
    setForm(emptyForm)
    setShowModal(true)
  }

  async function handleCreate(e) {                                      // Submit create form.
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/admin/users', form)                              // POST /admin/users
      toast.success('User created.')
      setShowModal(false)
      setFilters((f) => ({ ...f }))                                     // Trigger refetch.
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not create user.'))
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900'

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Clients</h1>
          <p className="text-sm text-slate-500">Registered accounts and their booking history.</p>
        </div>
        <button onClick={openCreate} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]">
          New user
        </button>
      </div>

      {/* Filters */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          type="text" placeholder="Search name / email / company…" value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
          className={inputClass}
        />
        <select value={filters.role} onChange={(e) => setFilter('role', e.target.value)} className={inputClass}>
          <option value="">All roles</option>
          <option value="client">Clients</option>
          <option value="admin">Admins</option>
        </select>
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
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Bookings</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3 text-slate-700">{u.email}</td>
                  <td className="px-4 py-3 text-slate-600">{u.phone || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{u.company_name || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{u.bookings_count}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">No users match these filters.</div>
          )}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <div>Page {meta.current_page} of {meta.last_page} · {meta.total} total</div>
          <div className="flex gap-2">
            <button onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))} disabled={meta.current_page === 1} className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50">Previous</button>
            <button onClick={() => setFilters((f) => ({ ...f, page: Math.min(meta.last_page, f.page + 1) }))} disabled={meta.current_page === meta.last_page} className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50">Next</button>
          </div>
        </div>
      )}

      {/* Create user modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-slate-900/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-4 text-lg font-semibold text-slate-900">New user</h3>

                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
                    <input type="text" value={form.name} onChange={(e) => updateField('name', e.target.value)} required className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                    <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} required className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                    <input type="password" value={form.password} onChange={(e) => updateField('password', e.target.value)} required minLength={8} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Role</label>
                    <select value={form.role} onChange={(e) => updateField('role', e.target.value)} className={inputClass}>
                      <option value="client">Client</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Phone (optional)</label>
                      <input type="tel" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Company (optional)</label>
                      <input type="text" value={form.company_name} onChange={(e) => updateField('company_name', e.target.value)} className={inputClass} />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setShowModal(false)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
                    <button type="submit" disabled={submitting} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60">
                      {submitting ? 'Creating…' : 'Create user'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}