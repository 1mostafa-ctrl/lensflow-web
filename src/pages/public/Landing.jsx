// File purpose: public landing — editorial hero, bento showcase, feature cards, final CTA.

import { Link } from 'react-router-dom'                                 // Routing.
import { motion } from 'framer-motion'                                  // Motion primitives.

// Hero stagger container — children fade-up 80ms apart.
const heroContainer = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }
const heroItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

// Curated Unsplash URLs (swap to your own photos when ready).
const IMG_HERO     = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2000&q=80'
const IMG_AUTO     = 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1400&q=80'
const IMG_MOTO     = 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80'
const IMG_ESTATE   = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'

const hideIfBroken = (e) => { e.currentTarget.style.display = 'none' } // Graceful fallback if a URL 404s.

export default function Landing() {
  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden">
        {/* Background with slow Ken Burns + dark gradients */}
        <div className="absolute inset-0 -z-10">
          <motion.img
            src={IMG_HERO}
            alt=""
            className="h-full w-full object-cover"
            onError={hideIfBroken}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1.12 }}
            transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          />
          {/* Left-side dark gradient so text pops */}
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/85 to-navy-deep/40" />
          {/* Bottom fade */}
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-transparent to-transparent" />
        </div>

        {/* Asymmetric content block — left-aligned, ~50% width */}
        <motion.div
          variants={heroContainer}
          initial="hidden"
          animate="show"
          className="mx-auto max-w-6xl px-4 pb-32 pt-24 md:px-6 md:pb-40 md:pt-32"
        >
          <div className="max-w-2xl">
            {/* Eyebrow */}
            <motion.div
              variants={heroItem}
              className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-lake"
            >
              Automotive · Motorcycle · Real Estate
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={heroItem}
              className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white md:text-7xl"
            >
              Cinematic <span className="text-sun">stills</span> for people who sell machines &amp; spaces.
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={heroItem}
              className="mt-6 max-w-lg text-lg text-slate-300"
            >
              Book a shoot, review watermarked proofs, and download high-resolution finals — all through one client portal.
            </motion.p>

            {/* CTAs */}
            <motion.div variants={heroItem} className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                to="/packages"
                className="rounded-md bg-sun px-5 py-2.5 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98]"
              >
                Browse packages
              </Link>
              <Link
                to="/register"
                className="rounded-md border border-lake/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-lake hover:bg-white/5"
              >
                Create account
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">
            <span>Scroll</span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="h-6 w-px bg-lake"
            />
          </div>
        </motion.div>
      </section>

      {/* ── BENTO SHOWCASE ─────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-lake">Showcase</div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">
              Three lanes. One studio.
            </h2>
          </div>
          <Link
            to="/packages"
            className="hidden text-sm text-lake underline-offset-4 transition hover:text-white hover:underline md:block"
          >
            See all packages →
          </Link>
        </div>

        {/* Asymmetric grid: large auto tile + two smaller right tiles */}
        <div className="grid gap-4 md:auto-rows-[220px] md:grid-cols-3">
          {/* Large tile — Automotive (2 cols × 2 rows) */}
          <Link
            to="/packages?category=automotive"
            className="group relative min-h-[360px] overflow-hidden rounded-2xl border border-lake/20 bg-navy-surface transition hover:border-sun/60 md:col-span-2 md:row-span-2 md:min-h-0"
          >
            <img
              src={IMG_AUTO}
              alt="Automotive"
              onError={hideIfBroken}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">01 · Automotive</div>
              <div className="font-display text-2xl font-semibold text-white md:text-3xl">
                Rolling shots. Static detail. Cinematic frames.
              </div>
            </div>
          </Link>

          {/* Motorcycle */}
          <Link
            to="/packages?category=motorcycle"
            className="group relative min-h-[220px] overflow-hidden rounded-2xl border border-lake/20 bg-navy-surface transition hover:border-sun/60 md:min-h-0"
          >
            <img
              src={IMG_MOTO}
              alt="Motorcycle"
              onError={hideIfBroken}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">02 · Motorcycle</div>
              <div className="font-display text-xl font-semibold text-white">Track &amp; street action.</div>
            </div>
          </Link>

          {/* Real Estate */}
          <Link
            to="/packages?category=real_estate"
            className="group relative min-h-[220px] overflow-hidden rounded-2xl border border-lake/20 bg-navy-surface transition hover:border-sun/60 md:min-h-0"
          >
            <img
              src={IMG_ESTATE}
              alt="Real Estate"
              onError={hideIfBroken}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">03 · Real Estate</div>
              <div className="font-display text-xl font-semibold text-white">Interiors, exteriors, twilight.</div>
            </div>
          </Link>
        </div>
      </section>

      {/* ── FEATURE CARDS ──────────────────────────────────── */}
      <section className="border-t border-lake/10 bg-navy/40 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mb-10 max-w-2xl">
            <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-lake">Why LensFlow</div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">
              Built for professional shoot workflows — not just a portfolio.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              { n: '01', title: 'Conflict-safe scheduling', body: 'Database-level overlap locking stops double bookings on the same track, studio, or property.' },
              { n: '02', title: 'Watermarked proofing', body: 'Clients pick favorites from a private proof gallery — previews are watermarked, originals stay locked.' },
              { n: '03', title: 'Payment-gated downloads', body: 'High-resolution originals unlock automatically the moment the invoice is marked paid.' },
            ].map((f) => (
              <div
                key={f.n}
                className="rounded-2xl border border-lake/20 bg-navy/40 p-6 transition hover:border-lake/50"
              >
                <div className="mb-3 font-mono text-xs text-lake">{f.n}</div>
                <h3 className="mb-2 font-display text-lg font-semibold text-white">{f.title}</h3>
                <p className="text-sm text-slate-400">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ──────────────────────────────────────── */}
      <section className="py-20 text-center">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="mb-4 font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">
            Ready to shoot?
          </h2>
          <p className="mb-8 text-slate-400">Pick a package and a date. We handle the rest.</p>
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 rounded-md bg-sun px-6 py-3 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98]"
          >
            Book a shoot
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}