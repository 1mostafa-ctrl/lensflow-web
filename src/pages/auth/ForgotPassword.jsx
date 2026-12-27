// File purpose: password reset with 2-step flow — mobile-friendly padding/typography.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
}

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState('email')
  const [direction, setDirection] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submitEmail(e) {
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

  async function submitReset(e) {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await api.post('/auth/forgot-password/reset', {
        email, code, password, password_confirmation: confirm,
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
    'w-full rounded-md border border-lake/20 bg-navy-surface/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <div className="rounded-2xl border border-lake/20 bg-navy/40 p-5 backdrop-blur-xl sm:p-8">
        <div className="mb-5 sm:mb-6">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Reset password</div>
          <h1 className="font-display text-xl font-semibold text-white sm:text-2xl">Forgot your password?</h1>
          <p className="mt-1 text-sm text-slate-400">We’ll send a 6-digit reset code.</p>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait" custom={direction}>
          {step === 'email' ? (
            <motion.form
              key="email"
              custom={direction}
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              onSubmit={submitEmail}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Email</label>
                <input type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required autoComplete="email" className={inputClass} />
              </div>
              <button
                type="submit" disabled={submitting}
                className="w-full rounded-md bg-sun px-3 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Sending…' : 'Send reset code'}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="reset"
              custom={direction}
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              onSubmit={submitReset}
              className="space-y-4"
            >
              <div>
                <p className="mb-3 text-xs text-slate-500">
                  If you don’t see the reset email within a minute, check your Spam or Promotions folder.
                </p>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Reset code</label>
                <input
                  type="text" inputMode="numeric" value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6} pattern="\d{6}" required autoFocus
                  placeholder="000000"
                  className="w-full rounded-md border border-lake/20 bg-navy-surface/60 px-3 py-3 text-center font-mono text-2xl tracking-[0.5em] text-white placeholder:text-slate-600 outline-none transition focus:border-sun"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">New password</label>
                <input type="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required minLength={8} autoComplete="new-password" className={inputClass} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Confirm new password</label>
                <input type="password" value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required minLength={8} autoComplete="new-password" className={inputClass} />
              </div>
              <button
                type="submit" disabled={submitting || code.length !== 6}
                className="w-full rounded-md bg-sun px-3 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Resetting…' : 'Reset password'}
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