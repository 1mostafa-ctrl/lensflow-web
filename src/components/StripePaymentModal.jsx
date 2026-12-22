// File purpose: Stripe payment modal — creates PaymentIntent + renders Stripe Payment Element.
// Fixed-height card (max 90vh) with a fixed header and a scrollable body.

import { useEffect, useMemo, useState } from 'react'                    // Hooks.
import { loadStripe } from '@stripe/stripe-js'                          // Lazy Stripe.js loader.
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js' // Stripe React.
import { motion } from 'framer-motion'                                  // Modal animations.
import { toast } from 'react-toastify'                                  // Toasts.
import api from '../api/client'                                         // Axios instance.

// Cache loadStripe per key — Stripe recommends loading it once.
let stripeCache = { key: null, promise: null }                          // Module-level cache.
function getStripe(publishableKey) {                                    // Returns a Stripe promise for a given key.
  if (!publishableKey) return null                                      // No key → nothing.
  if (stripeCache.key !== publishableKey) {                             // New key?
    stripeCache = { key: publishableKey, promise: loadStripe(publishableKey) } // Reload Stripe.js.
  }
  return stripeCache.promise                                            // Return cached promise.
}

function PaymentForm({ invoiceId, amount, onSuccess, onCancel }) {      // Inner form — must be inside <Elements>.
  const stripe = useStripe()                                            // Stripe instance (null until loaded).
  const elements = useElements()                                        // Elements instance.
  const [submitting, setSubmitting] = useState(false)                   // Submit flag.
  const [error, setError] = useState('')                                // Error message.

  async function handleSubmit(e) {                                      // Submit card details.
    e.preventDefault()
    if (!stripe || !elements) return                                    // Not ready.
    setSubmitting(true)                                                 // Disable button.
    setError('')                                                        // Clear old error.
    try {
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({ // Stripe confirmation.
        elements,
        redirect: 'if_required',                                        // No redirect for cards (3DS handled inline).
        confirmParams: { return_url: window.location.href },            // Fallback if redirect ever required.
      })
      if (stripeError) {                                                // Card declined, 3DS failed, etc.
        setError(stripeError.message || 'Payment failed.')
        return
      }
      if (paymentIntent?.status === 'succeeded') {                      // Payment succeeded!
        await api.post(`/invoices/${invoiceId}/verify-intent`, { intent_id: paymentIntent.id }) // Server-side verify + mark paid.
        toast.success('Payment received!')
        onSuccess()                                                     // Close modal + refresh booking.
      } else {                                                          // Some unexpected state.
        setError('Payment was not completed.')
      }
    } catch (err) {                                                     // Verify call failed or network error.
      const data = err?.response?.data
      setError(data?.message || 'Could not verify payment.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Stripe Payment Element (renders card form) */}
      <PaymentElement />
      {/* Error banner */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!stripe || submitting}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60"
        >
          {submitting ? 'Processing…' : `Pay $${amount}`}
        </button>
      </div>
    </form>
  )
}

export default function StripePaymentModal({ invoiceId, type, amount, onSuccess, onClose }) {
  const [clientSecret, setClientSecret] = useState(null)                // Secret from server.
  const [publishableKey, setPublishableKey] = useState(null)            // Publishable key from server.
  const [error, setError] = useState('')                                // Error if intent creation fails.

  useEffect(() => {                                                     // Fetch intent on mount / invoiceId change.
    let cancelled = false                                               // Unmount guard.
    api.post(`/invoices/${invoiceId}/stripe-intent`, { type })          // Create PaymentIntent server-side.
      .then((res) => {
        if (cancelled) return                                           // Skip if unmounted.
        const data = res.data.data
        setClientSecret(data.client_secret)                             // Store secret.
        setPublishableKey(data.publishable_key)                         // Store publishable key.
      })
      .catch((err) => {
        if (cancelled) return
        setError(err?.response?.data?.message || 'Could not start payment.')
      })
    return () => { cancelled = true }
  }, [invoiceId, type])

  const stripePromise = useMemo(() => getStripe(publishableKey), [publishableKey]) // Memoize the Stripe promise.

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      {/* Centering wrapper — min-h-full + flex so the modal centers and the overlay scrolls only if ever needed */}
      <div className="flex min-h-full items-center justify-center py-4">
        <motion.div
          className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-lg bg-white shadow-xl"
          initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Fixed header — stays visible while the body scrolls */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
            <h3 className="text-lg font-semibold text-slate-900">
              Pay {type === 'full' ? 'balance' : 'deposit'}
            </h3>
            <button onClick={onClose} className="text-sm text-slate-500 hover:text-slate-900">
              Close
            </button>
          </div>

          {/* Scrollable body — constrained height with internal scroll */}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            {!error && !clientSecret && (
              <div className="flex items-center justify-center py-10 text-sm text-slate-500">
                Preparing payment…
              </div>
            )}

            {clientSecret && stripePromise && (
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <PaymentForm invoiceId={invoiceId} amount={amount} onSuccess={onSuccess} onCancel={onClose} />
              </Elements>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}