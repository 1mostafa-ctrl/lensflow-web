// File purpose: registration with 2-step flow (form → OTP) — mobile-friendly padding.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'
import { useAuth } from '../../context/AuthContext'

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
}

export default function Register() {
  const navigate = useNavigate()
  const { applyAuth } = useAuth()
  const [step, setStep] = useState('form')
  const [direction, setDirection] = useState(1)
  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '',
    phone: '', company_name: '',
  })
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateForm(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function submitForm(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        password_confirmation: form.password_confirmation,
      }
      if (form.phone) payload.phone = form.phone
      if (form.company_name) payload.company_name = form.company_name

      await api.post('/auth/register/send-otp', payload)
      toast.success('Verification code sent. Check your email.')
      setDirection(1)
      setStep('otp')
    } catch (err) {
      const message = err?.response?.data?.message || 'Registration failed.'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  async function submitOtp(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await api.post('/auth/verify-otp', { email: form.email, code })
      const { user, token } = res.data.data
      applyAuth(user, token)
      toast.success('Account verified. Welcome to LensFlow!')
      navigate('/portal/bookings')
    } catch (err) {
      const message = err?.response?.data?.message || 'Invalid or expired code.'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  function goBack() {
    setDirection(-1)
    setError('')
    setStep('form')
    setCode('')
  }

  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy-surface/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <div className="rounded-2xl border border-lake/20 bg-navy/40 p-5 backdrop-blur-xl sm:p-8">
        <div className="mb-5 sm:mb-6">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Create account</div>
          <h1 className="font-display text-xl font-semibold text-white sm:text-2xl">Book shoots. Own your finals.</h1>
          <p className="mt-1 text-sm text-slate-400">Set up your account in two steps.</p>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait" custom={direction}>
          {step === 'form' ? (
            <motion.form
              key="form"
              custom={direction}
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              onSubmit={submitForm}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Full name</label>
                <input type="text" value={form.name}
                  onChange={(e) => updateForm('name', e.target.value)}
                  required className={inputClass} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Email</label>
                <input type="email" value={form.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  required autoComplete="email" className={inputClass} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Password</label>
                  <input type="password" value={form.password}
                    onChange={(e) => updateForm('password', e.target.value)}
                    required minLength={8} autoComplete="new-password" className={inputClass} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Confirm</label>
                  <input type="password" value={form.password_confirmation}
                    onChange={(e) => updateForm('password_confirmation', e.target.value)}
                    required minLength={8} autoComplete="new-password" className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Phone (optional)</label>
                  <input type="tel" value={form.phone}
                    onChange={(e) => updateForm('phone', e.target.value)}
                    className={inputClass} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Company (optional)</label>
                  <input type="text" value={form.company_name}
                    onChange={(e) => updateForm('company_name', e.target.value)}
                    className={inputClass} />
                </div>
              </div>
              <button
                type="submit" disabled={submitting}
                className="w-full rounded-md bg-sun px-3 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Sending code…' : 'Send verification code'}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="otp"
              custom={direction}
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              onSubmit={submitOtp}
              className="space-y-4"
            >
              <div>
                <p className="mb-1 text-sm text-slate-300">
                  We sent a 6-digit code to{' '}
                  <span className="font-medium text-white break-all">{form.email}</span>.
                </p>
                <p className="mb-3 text-xs text-slate-500">
                  If you don’t see it within a minute, check your Spam or Promotions folder.
                </p>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Verification code</label>
                <input
                  type="text" inputMode="numeric" value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6} pattern="\d{6}" required autoFocus
                  placeholder="000000"
                  className="w-full rounded-md border border-lake/20 bg-navy-surface/60 px-3 py-3 text-center font-mono text-2xl tracking-[0.5em] text-white placeholder:text-slate-600 outline-none transition focus:border-sun"
                />
              </div>
              <button
                type="submit" disabled={submitting || code.length !== 6}
                className="w-full rounded-md bg-sun px-3 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Verifying…' : 'Verify account'}
              </button>
              <button
                type="button" onClick={goBack}
                className="w-full text-center text-sm text-lake transition hover:text-white"
              >
                Use a different email
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="mt-6 text-sm">
          <Link to="/login" className="text-lake transition hover:text-white">Back to sign in</Link>
        </div>
      </div>
    </div>
  )
}