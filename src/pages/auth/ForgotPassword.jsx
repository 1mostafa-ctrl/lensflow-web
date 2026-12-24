// File purpose: password reset with internal 2-step flow (email → code + new password).

import { useState } from 'react'                                        // Local state.
import { Link, useNavigate } from 'react-router-dom'                    // Routing.
import { AnimatePresence, motion } from 'framer-motion'                 // Motion primitives.
import { toast } from 'react-toastify'                                  // Toasts.
import api from '../../api/client'                                       // Axios client.

const slideVariants = {                                                 // Step transition variants.
  enter: (dir) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
}

export default function ForgotPassword() {
  const navigate = useNavigate()                                        // Nav helper.
  const [step, setStep] = useState('email')                             // 'email' | 'reset'.
  const [direction, setDirection] = useState(1)                         // Forward/back.
  const [email, setEmail] = useState('')                                // Email field.
  const [code, setCode] = useState('')                                  // 6-digit code.
  const [password, setPassword] = useState('')                          // New password.
  const [confirm, setConfirm] = useState('')                            // Confirm new password.
  const [error, setError] = useState('')                                // Error message.
  const [submitting, setSubmitting] = useState(false)                   // Loading.

  async function submitEmail(e) {                                       // Step 1: request reset code.
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api.post('/auth/forgot-password/send-otp', { email })
      toast.success('If that email is registered, a reset code has been sent.')
      setDirection(1)
      setStep('reset')
    } catch (err) {
      const message = err?.response?.data?.message || 'Could not send reset code.'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  async function submitReset(e) {                                       // Step 2: submit code + new password.
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await api.post('/auth/forgot-password/reset', {
        email,
        code,
        password,
        password_confirmation: confirm,
      })
      toast.success('Password reset. You can sign in now.')
      navigate('/login')
    } catch (err) {
      const message = err?.response?.data?.message || 'Invalid or expired code.'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900'

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Reset password</h1>
      <p className="mb-6 text-sm text-slate-500">
        Enter your email and we’ll send a 6-digit reset code.
      </p>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Step switch */}
      <AnimatePresence mode="wait" custom={direction}>
        {step === 'email' ? (
          <motion.form
            key="email"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onSubmit={submitEmail}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Sending…' : 'Send reset code'}
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="reset"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onSubmit={submitReset}
            className="space-y-4"
          >
            <div>
              <p className="mb-3 text-xs text-slate-500">
                If you don’t see the reset email within a minute, check your Spam or Promotions folder.
              </p>
              <label className="mb-1 block text-sm font-medium text-slate-700">Reset code</label>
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

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">New password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Confirm new password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting || code.length !== 6}
              className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Resetting…' : 'Reset password'}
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