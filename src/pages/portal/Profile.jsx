// File purpose: client profile — dark forms for contact + password, mobile-friendly.

import { useState } from 'react'
import { toast } from 'react-toastify'
import api from '../../api/client'
import { useAuth } from '../../context/AuthContext'

export default function Profile() {
  const { user, refreshUser } = useAuth()

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [company, setCompany] = useState(user?.company_name || '')
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPwd, setCurrentPwd] = useState('')
  const [newPwd, setNewPwd] = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')
  const [savingPwd, setSavingPwd] = useState(false)

  async function handleProfile(e) {
    e.preventDefault()
    setSavingProfile(true)
    try {
      await api.patch('/users/profile', { name, phone: phone || null, company_name: company || null })
      await refreshUser()
      toast.success('Profile updated.')
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not update profile.'))
    } finally { setSavingProfile(false) }
  }

  async function handlePassword(e) {
    e.preventDefault()
    if (newPwd !== confirmPwd) { toast.error('Passwords do not match.'); return }
    setSavingPwd(true)
    try {
      await api.patch('/users/profile', {
        current_password: currentPwd,
        password: newPwd,
        password_confirmation: confirmPwd,
      })
      setCurrentPwd(''); setNewPwd(''); setConfirmPwd('')
      toast.success('Password changed.')
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not change password.'))
    } finally { setSavingPwd(false) }
  }

  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy-surface/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-6">
      <div>
        <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Account</div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Profile</h1>
        <p className="mt-1 text-sm text-slate-400">Update your details and password.</p>
      </div>

      <div className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:p-5">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Account</div>
        <div className="mt-2 font-mono text-white break-all">{user?.email}</div>
        <div className="mt-1 font-mono text-xs capitalize text-slate-500">Role · {user?.role}</div>
      </div>

      <form onSubmit={handleProfile} className="space-y-4 rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:p-6">
        <h2 className="font-display text-lg font-semibold text-white">Contact details</h2>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Company</label>
            <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className={inputClass} />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="w-full rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:py-2"
          >
            {savingProfile ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>

      <form onSubmit={handlePassword} className="space-y-4 rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl sm:p-6">
        <h2 className="font-display text-lg font-semibold text-white">Change password</h2>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Current password</label>
          <input type="password" value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)}
            required autoComplete="current-password" className={inputClass} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">New password</label>
            <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)}
              required minLength={8} autoComplete="new-password" className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Confirm new password</label>
            <input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)}
              required minLength={8} autoComplete="new-password" className={inputClass} />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPwd}
            className="w-full rounded-md bg-sun px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:py-2"
          >
            {savingPwd ? 'Changing…' : 'Change password'}
          </button>
        </div>
      </form>
    </div>
  )
}