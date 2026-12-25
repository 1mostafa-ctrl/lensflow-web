// File purpose: Stripe payment modal — creates PaymentIntent + renders Stripe Payment Element.
// Dark theme: glass navy card, night Stripe appearance, fixed header + scrollable body.

import { useEffect, useMemo, useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../api/client'

// Cache loadStripe per key — Stripe recommends loading it once.
let stripeCache = { key: null, promise: null }
function getStripe(publishableKey) {
  if (!publishableKey) return null
  if (stripeCache.key !== publishableKey) {
    stripeCache = { key: publishableKey, promise: loadStripe(publishableKey) }
  }
  return stripeCache.promise
}

function PaymentForm({ invoiceId, amount, onSuccess, onCancel }) {
  const stripe = useStripe()
  const elements = useElements()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!stripe || !elements) return
    setSubmitting(true)
    setError('')
    try {
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
        confirmParams: { return_url: window.location.href },
      })
      if (stripeError) {
        setError(stripeError.message || 'Payment failed.')
        return
      }
      if (paymentIntent?.status === 'succeeded') {
        await api.post(`/invoices/${invoiceId}/verify-intent`, { intent_id: paymentIntent.id })
        toast.success('Payment received!')
        onSuccess()
      } else {
        setError('Payment was not completed.')
      }
    } catch (err) {
      const data = err?.response?.data
      setError(data?.message || 'Could not verify payment.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Stripe Payment Element — its inner fields already render in night theme via parent Elements options */}
      <PaymentElement />

      {/* Error banner — dark red */}
      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-md border border-lake/30 px-4 py-2 text-sm text-slate-300 transition hover:bg-lake/10 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!stripe || submitting}
          className="rounded-md bg-sun px-4 py-2 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] disabled:opacity-60"
        >
          {submitting ? 'Processing…' : `Pay $${amount}`}
        </button>
      </div>
    </form>
  )
}

export default function StripePaymentModal({ invoiceId, type, amount, onSuccess, onClose }) {
  const [clientSecret, setClientSecret] = useState(null)
  const [publishableKey, setPublishableKey] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api.post(`/invoices/${invoiceId}/stripe-intent`, { type })
      .then((res) => {
        if (cancelled) return
        const data = res.data.data
        setClientSecret(data.client_secret)
        setPublishableKey(data.publishable_key)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err?.response?.data?.message || 'Could not start payment.')
      })
    return () => { cancelled = true }
  }, [invoiceId, type])

  const stripePromise = useMemo(() => getStripe(publishableKey), [publishableKey])

  // Stripe Elements appearance — dark theme variables to match the modal surface
  const elementsOptions = useMemo(() => ({
    clientSecret,
    appearance: {
      theme: 'night',                                                 // Stripe's built-in night theme
      variables: {
        colorPrimary: '#FEDF17',                                      // Sun Yellow accents inside fields
        colorBackground: '#132D5A',                                   // Navy surface — matches modal
        colorText: '#F8FAFC',                                         // Mist body text
        colorTextSecondary: '#94A3B8',                                // Muted labels
        colorDanger: '#EF4444',                                       // Validation errors
        fontFamily: 'Plus Jakarta Sans, system-ui, sans-serif',
        borderRadius: '8px',
      },
    },
  }), [clientSecret])

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-y-auto bg-navy-deep/80 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      {/* Centering wrapper — keeps scroll-on-overlay behavior while modal is capped at 90vh */}
      <div className="flex min-h-full items-center justify-center py-4">
        <motion.div
          className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-lake/20 bg-navy shadow-2xl"
          initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Fixed header — stays visible while the body scrolls */}
          <div className="flex shrink-0 items-center justify-between border-b border-lake/20 px-5 py-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-lake">
                Secure checkout
              </div>
              <h3 className="font-display text-lg font-semibold text-white">
                Pay {type === 'full' ? 'balance' : 'deposit'}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-sm text-slate-400 transition hover:text-white"
            >
              Close
            </button>
          </div>

          {/* Scrollable body */}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {/* Server-side error (intent creation failed, Stripe not configured, etc.) */}
            {error && (
              <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error}
              </div>
            )}

            {/* Preparing state */}
            {!error && !clientSecret && (
              <div className="flex flex-col items-center justify-center gap-3 py-10 text-sm text-slate-400">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-lake/30 border-t-sun motion-reduce:animate-none" />
                Preparing payment…
              </div>
            )}

            {/* Stripe Element wrapped with night appearance */}
            {clientSecret && stripePromise && (
              <Elements stripe={stripePromise} options={elementsOptions}>
                <PaymentForm
                  invoiceId={invoiceId}
                  amount={amount}
                  onSuccess={onSuccess}
                  onCancel={onClose}
                />
              </Elements>
            )}

            {/* Tiny reassurance footer */}
            {clientSecret && (
              <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Test mode · Card 4242 4242 4242 4242
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}