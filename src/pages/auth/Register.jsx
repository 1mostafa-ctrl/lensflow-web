// File purpose: registration with internal 2-step flow (form → OTP verification).

import { useState } from 'react'                                        // Local state.
import { Link, useNavigate } from 'react-router-dom'                    // Routing.
import { AnimatePresence, motion } from 'framer-motion'                 // Motion primitives.
import { toast } from 'react-toastify'                                  // Toasts.
import api from '../../api/client'                                       // Axios client.
import { useAuth } from '../../context/AuthContext'                     // Auth state.

const slideVariants = {                                                 // Step transition variants.
  enter: (dir) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
}

export default function Register() {
  const navigate = useNavigate()                                        // Programmatic nav.
  const { applyAuth } = useAuth()                                       // Set user + token.
  const [step, setStep] = useState('form')                              // 'form' | 'otp'.
  const [direction, setDirection] = useState(1)                         // 1 = forward, -1 = back.
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    company_name: '',
  })
  const [code, setCode] = useState('')                                  // OTP code (6 digits).
  const [error, setError] = useState('')                                // Error message.
  const [submitting, setSubmitting] = useState(false)                   // Loading flag.

  function updateForm(field, value) {                                   // Helper to update one field.
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function submitForm(e) {                                        // Step 1 submit.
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

  async function submitOtp(e) {                                         // Step 2 submit.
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

  function goBack() {                                                   // Return to step 1.
    setDirection(-1)
    setError('')
    setStep('form')
    setCode('')
  }

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900'

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Create your account</h1>
      <p className="mb-6 text-sm text-slate-500">
        Book shoots and manage your proofs in one place.
      </p>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Step switch wrapper */}
      <AnimatePresence mode="wait" custom={direction}>
        {step === 'form' ? (
          <motion.form
            key="form"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onSubmit={submitForm}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateForm('name', e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateForm('email', e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => updateForm('password', e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Confirm password
                </label>
                <input
                  type="password"
                  value={form.password_confirmation}
                  onChange={(e) => updateForm('password_confirmation', e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Phone (optional)
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateForm('phone', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Company (optional)
                </label>
                <input
                  type="text"
                  value={form.company_name}
                  onChange={(e) => updateForm('company_name', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Sending code…' : 'Send verification code'}
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="otp"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onSubmit={submitOtp}
            className="space-y-4"
          >
            <div>
              <p className="mb-1 text-sm text-slate-600">
                We sent a 6-digit code to{' '}
                <span className="font-medium text-slate-900">{form.email}</span>.
              </p>
              <p className="mb-3 text-xs text-slate-500">
                If you don’t see it within a minute, check your Spam or Promotions folder.
              </p>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Verification code
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                pattern="\d{6}"
                required
                autoFocus
                placeholder="000000"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-center text-2xl tracking-[0.5em] outline-none focus:border-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || code.length !== 6}
              className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Verifying…' : 'Verify account'}
            </button>

            <button
              type="button"
              onClick={goBack}
              className="w-full text-center text-sm text-slate-600 hover:text-slate-900"
            >
              Use a different email
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="mt-6 text-sm">
        <Link to="/login" className="text-slate-600 hover:text-slate-900">
          Back to sign in
        </Link>
      </div>
    </div>
  )
}