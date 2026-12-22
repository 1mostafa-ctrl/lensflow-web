// File purpose: client profile page — update name/phone/company and change password.

import { useState } from 'react'                                        // Form state.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.
import { useAuth } from '../../context/AuthContext'                     // Auth state.

export default function Profile() {                                     // Page component.
  const { user, refreshUser } = useAuth()                               // Current user + refresh helper.

  // Profile fields (initialized from current user)
  const [name, setName] = useState(user?.name || '')                    // Name field.
  const [phone, setPhone] = useState(user?.phone || '')                 // Phone field.
  const [company, setCompany] = useState(user?.company_name || '')      // Company field.
  const [savingProfile, setSavingProfile] = useState(false)             // Saving profile flag.

  // Password fields
  const [currentPwd, setCurrentPwd] = useState('')                      // Current password.
  const [newPwd, setNewPwd] = useState('')                              // New password.
  const [confirmPwd, setConfirmPwd] = useState('')                      // Confirm new password.
  const [savingPwd, setSavingPwd] = useState(false)                     // Saving password flag.

  async function handleProfile(e) {                                     // Submit profile update.
    e.preventDefault()
    setSavingProfile(true)
    try {
      await api.patch('/users/profile', {                               // PATCH /users/profile.
        name,
        phone: phone || null,
        company_name: company || null,
      })
      await refreshUser()                                               // Sync AuthContext user.
      toast.success('Profile updated.')
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not update profile.'))
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePassword(e) {                                    // Submit password change.
    e.preventDefault()
    if (newPwd !== confirmPwd) {                                        // Client-side match check.
      toast.error('Passwords do not match.')
      return
    }
    setSavingPwd(true)
    try {
      await api.patch('/users/profile', {                               // Same endpoint, different fields.
        current_password: currentPwd,
        password: newPwd,
        password_confirmation: confirmPwd,
      })
      setCurrentPwd('')
      setNewPwd('')
      setConfirmPwd('')
      toast.success('Password changed.')
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.errors ? Object.values(data.errors).flat()[0] : (data?.message || 'Could not change password.'))
    } finally {
      setSavingPwd(false)
    }
  }

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900'

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500">Update your details and password.</p>
      </div>

      {/* Account info read-only */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
        <div className="text-xs uppercase tracking-wide text-slate-500">Account</div>
        <div className="mt-2 font-medium text-slate-900">{user?.email}</div>
        <div className="mt-1 text-xs capitalize text-slate-500">Role: {user?.role}</div>
      </div>

      {/* Profile form */}
      <form onSubmit={handleProfile} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Contact details</h2>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Company / dealership</label>
            <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className={inputClass} />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60"
          >
            {savingProfile ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>

      {/* Password form */}
      <form onSubmit={handlePassword} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Current password</label>
          <input
            type="password"
            value={currentPwd}
            onChange={(e) => setCurrentPwd(e.target.value)}
            required
            autoComplete="current-password"
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">New password</label>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Confirm new password</label>
            <input
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPwd}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60"
          >
            {savingPwd ? 'Changing…' : 'Change password'}
          </button>
        </div>
      </form>
    </div>
  )
}