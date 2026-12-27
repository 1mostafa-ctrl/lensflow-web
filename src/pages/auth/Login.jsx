// File purpose: unified login screen — dark, mobile-friendly padding/typography.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useAnimation } from 'framer-motion'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const shakeControls = useAnimation()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login(email, password)
      toast.success(`Welcome back, ${user.name}.`)
      if (user.role === 'admin') {
        navigate('/admin/dashboard')
      } else {
        navigate('/portal/bookings')
      }
    } catch (err) {
      const message = err?.response?.data?.message || 'Login failed.'
      setError(message)
      toast.error(message)
      shakeControls.start({
        x: [0, -8, 8, -5, 5, 0],
        transition: { duration: 0.32, ease: 'linear' },
      })
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-md border border-lake/20 bg-navy-surface/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sun sm:py-2'

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="rounded-2xl border border-lake/20 bg-navy/40 p-5 backdrop-blur-xl sm:p-8"
      >
        <div className="mb-5 sm:mb-6">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Sign in</div>
          <h1 className="font-display text-xl font-semibold text-white sm:text-2xl">Welcome back.</h1>
          <p className="mt-1 text-sm text-slate-400">Access your bookings, proofs and downloads.</p>
        </div>

        {error && (
          <motion.div
            animate={shakeControls}
            className="mb-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-sun px-3 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 flex justify-between text-sm">
          <Link to="/register" className="text-lake transition hover:text-white">Create account</Link>
          <Link to="/forgot-password" className="text-lake transition hover:text-white">Forgot password?</Link>
        </div>

        <div className="mt-8 rounded-md border border-lake/15 bg-navy-surface/40 p-3 text-xs">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">Demo accounts</div>
          <div className="font-mono text-slate-300 break-all">admin@lensflow.test · password</div>
          <div className="font-mono text-slate-300 break-all">client@lensflow.test · password</div>
        </div>
      </motion.div>
    </div>
  )
}