// File purpose: admin clients directory — mobile-friendly header, min-width table, dark modal.

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'

const emptyForm = { name: '', email: '', password: '', role: 'client', phone: '', company_name: '' }

export default function AdminUsers() {
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', role: '', page: 1 })
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    const params = { page: filters.page }
    if (filters.search) params.search = filters.search
    if (filters.role) params.role = filters.role

    api.get('/admin/users', { params })
      .then((res) => {
        if (cancelled) return
        setItems(res.data.data.items || [])
        setMeta(res.data.data.meta)
      })
      .catch(() => { if (!cancelled) toast.error('Could not load users.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [filters])

  function setFilter(field, value) { setFilters((f) => ({ ...f, [field]: value, page: 1 })) }
  function updateField(field, value) { setForm((f) => ({ ...f, [field]: value })) }
  function openCreate() { setForm(emptyForm); setShowModal(true) }

  async function handleCreate(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/admin/users', form)
      toast.success('User created.')
      setShowModal(false)
      setFilters((f) => ({ ...f }))
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not create user.'))
    } finally { setSubmitting(false) }
  }

  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

  return (
    <div>
      <div className="mb-6 flex flex-col items-start gap-3 sm:mb-8 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Directory</div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Clients</h1>
          <p className="mt-1 text-sm text-slate-400">Registered accounts and their booking history.</p>
        </div>
        <button onClick={openCreate} className="w-full rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] sm:w-auto sm:py-2">
          New user
        </button>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        <input type="text" placeholder="Search name / email / company…" value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)} className={inputClass} />
        <select value={filters.role} onChange={(e) => setFilter('role', e.target.value)} className={inputClass}>
          <option value="">All roles</option>
          <option value="client">Clients</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-md bg-navy-surface/40 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-lake/20 bg-navy-surface/40 backdrop-blur-xl">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-lake/15 bg-navy/60 font-mono text-[10px] uppercase tracking-wider text-lake">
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
                <tr key={u.id} className="border-b border-lake/10 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-white">{u.name}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-300">{u.email}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400">{u.phone || '—'}</td>
                  <td className="px-4 py-3 text-slate-400">{u.company_name || '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.role === 'admin'
                        ? 'bg-purple-400/15 text-purple-300 ring-1 ring-purple-400/25'
                        : 'bg-slate-400/15 text-slate-400 ring-1 ring-slate-400/25'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-300">{u.bookings_count}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-500">
                    {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-400">No users match these filters.</div>
          )}
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
          <div>Page {meta.current_page} of {meta.last_page} · {meta.total} total</div>
          <div className="flex gap-2">
            <button onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))} disabled={meta.current_page === 1} className="rounded-md border border-lake/30 px-3 py-1.5 transition hover:bg-lake/10 disabled:opacity-40">Previous</button>
            <button onClick={() => setFilters((f) => ({ ...f, page: Math.min(meta.last_page, f.page + 1) }))} disabled={meta.current_page === meta.last_page} className="rounded-md border border-lake/30 px-3 py-1.5 transition hover:bg-lake/10 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy-deep/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-lake/20 bg-navy-surface p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-4 font-display text-lg font-semibold text-white">New user</h3>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Full name</label>
                    <input type="text" value={form.name} onChange={(e) => updateField('name', e.target.value)} required className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Email</label>
                    <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} required autoComplete="off" className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Password</label>
                    <input type="password" value={form.password} onChange={(e) => updateField('password', e.target.value)} required minLength={8} autoComplete="new-password" className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Role</label>
                    <select value={form.role} onChange={(e) => updateField('role', e.target.value)} className={inputClass}>
                      <option value="client">Client</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Phone (optional)</label>
                      <input type="tel" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Company (optional)</label>
                      <input type="text" value={form.company_name} onChange={(e) => updateField('company_name', e.target.value)} className={inputClass} />
                    </div>
                  </div>
                  <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end sm:gap-3">
                    <button type="button" onClick={() => setShowModal(false)} className="rounded-md border border-lake/30 px-4 py-2.5 text-sm text-slate-300 hover:bg-lake/10 sm:py-2">Cancel</button>
                    <button type="submit" disabled={submitting} className="rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:py-2">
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