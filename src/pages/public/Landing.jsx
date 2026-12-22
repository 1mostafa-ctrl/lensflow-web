// File purpose: public landing page with staggered hero reveal + animated feature cards.

import { Link } from 'react-router-dom'                                 // Routing.
import { motion } from 'framer-motion'                                  // Motion primitives.

// Container variants — stagger children by 0.08s
const heroContainer = {                                                 // Parent variant map.
  hidden: {},                                                           // No visual change on parent.
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } }, // Each child starts 80ms after the previous.
}

// Child variants — each element fades up
const heroItem = {                                                      // One item's start/end states.
  hidden: { opacity: 0, y: 18 },                                        // Start slightly below, invisible.
  show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } }, // 0.55s easeOut — per plan.
}

// Feature card variants — same for the 3 cards below the fold
const cardItem = {                                                      // Feature card start/end.
  hidden: { opacity: 0, y: 20 },                                        // Start below.
  show:   { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }, // 0.4s easeOut.
}

export default function Landing() {                                     // Landing component.
  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-slate-200 bg-white">
        <motion.div
          className="mx-auto max-w-6xl px-4 py-20 text-center"
          variants={heroContainer}                                      // Stagger container.
          initial="hidden"                                              // Start in hidden state.
          animate="show"                                                // Animate to visible on mount.
        >
          {/* Big heading */}
          <motion.h1
            variants={heroItem}
            className="mb-4 text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl"
          >
            Automotive, Moto &amp; Real Estate Photography
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={heroItem}
            className="mx-auto mb-8 max-w-2xl text-slate-600"
          >
            Book a shoot, review watermarked proofs, and download high-resolution finals
            through one client portal.
          </motion.p>

          {/* CTA row */}
          <motion.div variants={heroItem} className="flex justify-center gap-3">
            <Link
              to="/packages"
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
            >
              Browse packages
            </Link>
            <Link
              to="/register"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 active:scale-[0.98]"
            >
              Create an account
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Feature grid */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <motion.div
          className="grid gap-6 md:grid-cols-3"
          variants={heroContainer}
          initial="hidden"
          whileInView="show"                                            // Trigger when scrolled into view.
          viewport={{ once: true }}                                     // Only once — no flicker on scroll-up.
        >
          {[
            {
              title: 'Conflict-safe scheduling',
              body: 'Database-level overlap locking stops double bookings.',
            },
            {
              title: 'Watermarked proofing',
              body: 'Clients pick favorites from a private proof gallery.',
            },
            {
              title: 'Payment-gated downloads',
              body: 'High-resolution originals unlock after the invoice is paid.',
            },
          ].map((f) => (
            <motion.div
              key={f.title}
              variants={cardItem}
              className="rounded-lg border border-slate-200 bg-white p-6 transition duration-300 ease-out hover:-translate-y-1 hover:shadow-md"
            >
              <h3 className="mb-1 font-medium text-slate-900">{f.title}</h3>
              <p className="text-sm text-slate-600">{f.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  )
}