// File purpose: unified login screen for clients and admins.

import { useState } from 'react'                                        // Form state.
import { Link, useNavigate } from 'react-router-dom'                    // Routing.
import { motion, useAnimation } from 'framer-motion'                    // Motion + animation controller.
import { toast } from 'react-toastify'                                  // Toasts.
import { useAuth } from '../../context/AuthContext'                     // Auth state.

export default function Login() {
  const { login } = useAuth()                                           // Login function from context.
  const navigate = useNavigate()                                        // Programmatic nav.
  const [email, setEmail] = useState('')                                // Email field.
  const [password, setPassword] = useState('')                          // Password field.
  const [error, setError] = useState('')                                // Error message.
  const [submitting, setSubmitting] = useState(false)                   // Disable button while in flight.
  const shakeControls = useAnimation()                                  // Controller for the shake animation.

  async function handleSubmit(e) {                                      // Submit handler.
    e.preventDefault()                                                  // No page reload.
    setError('')                                                        // Clear old error.
    setSubmitting(true)                                                 // Disable button.
    try {
      const user = await login(email, password)                         // Calls AuthContext.
      toast.success(`Welcome back, ${user.name}.`)                      // Success toast.
      if (user.role === 'admin') {
        navigate('/admin/dashboard')
      } else {
        navigate('/portal/bookings')
      }
    } catch (err) {
      const message = err?.response?.data?.message || 'Login failed.'   // Prefer API message.
      setError(message)
      toast.error(message)
      shakeControls.start({                                             // Trigger the micro-shake.
        x: [0, -8, 8, -5, 5, 0],
        transition: { duration: 0.32, ease: 'linear' },
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      {/* Animate the card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <h1 className="mb-2 text-2xl font-semibold text-slate-900">Sign in</h1>
        <p className="mb-6 text-sm text-slate-500">Welcome back to LensFlow Studio.</p>

        {/* Animated error banner */}
        {error && (
          <motion.div
            animate={shakeControls}
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 flex justify-between text-sm">
          <Link to="/register" className="text-slate-600 hover:text-slate-900">
            Create account
          </Link>
          <Link to="/forgot-password" className="text-slate-600 hover:text-slate-900">
            Forgot password?
          </Link>
        </div>

        <div className="mt-8 rounded-md bg-slate-100 p-3 text-xs text-slate-600">
          <div className="font-medium text-slate-800">Demo accounts</div>
          <div>Admin: admin@lensflow.test / password</div>
          <div>Client: client@lensflow.test / password</div>
        </div>
      </motion.div>
    </div>
  )
}