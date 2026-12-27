// File purpose: public landing — editorial hero, bento showcase, feature cards, final CTA.

import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const heroContainer = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }
const heroItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

const IMG_HERO   = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2000&q=80'
const IMG_AUTO   = 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1400&q=80'
const IMG_MOTO   = 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80'
const IMG_ESTATE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'

const hideIfBroken = (e) => { e.currentTarget.style.display = 'none' }

export default function Landing() {
  return (
    <div>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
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
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/85 to-navy-deep/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-transparent to-transparent" />
        </div>

        <motion.div
          variants={heroContainer}
          initial="hidden"
          animate="show"
          className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:pb-28 sm:pt-24 md:px-6 md:pb-40 md:pt-32"
        >
          <div className="max-w-2xl">
            <motion.div variants={heroItem} className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:mb-6 sm:text-[11px]">
              Automotive · Motorcycle · Real Estate
            </motion.div>

            <motion.h1
              variants={heroItem}
              className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-7xl"
            >
              Cinematic <span className="text-sun">stills</span> for people who sell machines &amp; spaces.
            </motion.h1>

            <motion.p variants={heroItem} className="mt-5 max-w-lg text-base text-slate-300 sm:mt-6 sm:text-lg">
              Book a shoot, review watermarked proofs, and download high-resolution finals — all through one client portal.
            </motion.p>

            <motion.div variants={heroItem} className="mt-8 flex w-full flex-col gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:items-center">
              <Link
                to="/packages"
                className="w-full rounded-md bg-sun px-5 py-3 text-center text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98] sm:w-auto sm:py-2.5"
              >
                Browse packages
              </Link>
              <Link
                to="/register"
                className="w-full rounded-md border border-lake/30 px-5 py-3 text-center text-sm font-semibold text-white transition hover:border-lake hover:bg-white/5 sm:w-auto sm:py-2.5"
              >
                Create account
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll cue — hidden on very small screens to save vertical space */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 sm:bottom-8 sm:block"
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

      {/* BENTO SHOWCASE */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16 md:px-6 md:py-24">
        <div className="mb-8 flex items-end justify-between gap-6 sm:mb-10">
          <div>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Showcase</div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-4xl">
              Three lanes. One studio.
            </h2>
          </div>
          <Link
            to="/packages"
            className="hidden text-sm text-lake underline-offset-4 transition hover:text-white hover:underline sm:block"
          >
            See all packages →
          </Link>
        </div>

        <div className="grid gap-3 sm:gap-4 md:auto-rows-[220px] md:grid-cols-3">
          {/* Large tile */}
          <Link
            to="/packages?category=automotive"
            className="group relative min-h-[240px] overflow-hidden rounded-2xl border border-lake/20 bg-navy-surface transition hover:border-sun/60 sm:min-h-[360px] md:col-span-2 md:row-span-2 md:min-h-0"
          >
            <img
              src={IMG_AUTO}
              alt="Automotive"
              onError={hideIfBroken}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">01 · Automotive</div>
              <div className="font-display text-xl font-semibold text-white sm:text-2xl md:text-3xl">
                Rolling shots. Static detail. Cinematic frames.
              </div>
            </div>
          </Link>

          {/* Motorcycle */}
          <Link
            to="/packages?category=motorcycle"
            className="group relative min-h-[180px] overflow-hidden rounded-2xl border border-lake/20 bg-navy-surface transition hover:border-sun/60 sm:min-h-[220px] md:min-h-0"
          >
            <img
              src={IMG_MOTO}
              alt="Motorcycle"
              onError={hideIfBroken}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/30 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">02 · Motorcycle</div>
              <div className="font-display text-lg font-semibold text-white sm:text-xl">Track &amp; street action.</div>
            </div>
          </Link>

          {/* Real Estate */}
          <Link
            to="/packages?category=real_estate"
            className="group relative min-h-[180px] overflow-hidden rounded-2xl border border-lake/20 bg-navy-surface transition hover:border-sun/60 sm:min-h-[220px] md:min-h-0"
          >
            <img
              src={IMG_ESTATE}
              alt="Real Estate"
              onError={hideIfBroken}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/30 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-lake">03 · Real Estate</div>
              <div className="font-display text-lg font-semibold text-white sm:text-xl">Interiors, exteriors, twilight.</div>
            </div>
          </Link>
        </div>
      </section>

      {/* FEATURE CARDS */}
      <section className="border-t border-lake/10 bg-navy/40 py-12 sm:py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mb-8 max-w-2xl sm:mb-10">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-lake sm:text-[11px]">Why LensFlow</div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-4xl">
              Built for professional shoot workflows — not just a portfolio.
            </h2>
          </div>

          <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
            {[
              { n: '01', title: 'Conflict-safe scheduling', body: 'Database-level overlap locking stops double bookings on the same track, studio, or property.' },
              { n: '02', title: 'Watermarked proofing', body: 'Clients pick favorites from a private proof gallery — previews are watermarked, originals stay locked.' },
              { n: '03', title: 'Payment-gated downloads', body: 'High-resolution originals unlock automatically the moment the invoice is marked paid.' },
            ].map((f) => (
              <div key={f.n} className="rounded-2xl border border-lake/20 bg-navy/40 p-5 transition hover:border-lake/50 sm:p-6">
                <div className="mb-3 font-mono text-xs text-lake">{f.n}</div>
                <h3 className="mb-2 font-display text-lg font-semibold text-white">{f.title}</h3>
                <p className="text-sm text-slate-400">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="mb-3 font-display text-2xl font-semibold tracking-tight text-white sm:mb-4 sm:text-3xl md:text-4xl">
            Ready to shoot?
          </h2>
          <p className="mb-6 text-sm text-slate-400 sm:mb-8 sm:text-base">Pick a package and a date. We handle the rest.</p>
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 rounded-md bg-sun px-6 py-3 text-sm font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98]"
          >
            Book a shoot <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}