// File purpose: public packages catalog with glass cards, category tabs, and URL param support.

import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'                 // URL param support.
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../../api/client'

const BACKEND_ORIGIN = import.meta.env.VITE_BACKEND_ORIGIN
  || (import.meta.env.VITE_API_URL ? new URL(import.meta.env.VITE_API_URL).origin : 'http://127.0.0.1:8000')

const categories = [
  { key: 'all', label: 'All' },
  { key: 'automotive', label: 'Automotive' },
  { key: 'motorcycle', label: 'Motorcycle' },
  { key: 'real_estate', label: 'Real Estate' },
]

const categoryLabels = { automotive: 'Automotive', motorcycle: 'Motorcycle', real_estate: 'Real Estate' }

export default function Packages() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()             // Reads/writes ?category=...
  const active = searchParams.get('category') || 'all'                  // Active tab from URL.

  useEffect(() => {
    let cancelled = false
    api.get('/packages')
      .then((res) => { if (!cancelled) setPackages(res.data.data.items || []) })
      .catch(() => toast.error('Could not load packages.'))
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  function selectCategory(key) {                                        // Update URL param (keeps back/forward working).
    if (key === 'all') setSearchParams({})
    else setSearchParams({ category: key })
  }

  const visible = active === 'all' ? packages : packages.filter((p) => p.category === active)

  const hideIfBroken = (e) => { e.currentTarget.style.display = 'none' }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Page heading */}
      <div className="mb-8">
        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-lake">Catalog</div>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-white">Shoot packages</h1>
        <p className="mt-1 text-sm text-slate-400">
          Pick a package, pick a date, and we’ll take care of the rest.
        </p>
      </div>

      {/* Category filter tabs — sliding pill */}
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c.key}
            onClick={() => selectCategory(c.key)}
            className={`relative rounded-full px-4 py-1.5 text-sm transition ${
              active === c.key ? 'text-navy' : 'text-slate-400 hover:text-white'
            }`}
          >
            {active === c.key && (
              <motion.span
                layoutId="activeFilterPill"
                className="absolute inset-0 -z-10 rounded-full bg-sun"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            {c.label}
          </button>
        ))}
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl border border-lake/10 bg-navy-surface/40 motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-lake/20 bg-navy/40 p-10 text-center text-slate-400">
          No packages in this category yet.
        </div>
      )}

      {/* Package cards */}
      {!loading && visible.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((pkg, index) => (
            <motion.article
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
              className="flex flex-col overflow-hidden rounded-2xl border border-lake/20 bg-navy-surface/40 backdrop-blur-xl transition duration-200 ease-in-out hover:-translate-y-0.5 hover:border-sun"
            >
              {/* Cover image */}
              <div className="aspect-[16/9] w-full overflow-hidden bg-navy-deep">
                {pkg.cover_image_path ? (
                  <img
                    src={
                      pkg.cover_image_path.startsWith('http')
                        ? pkg.cover_image_path
                        : `${BACKEND_ORIGIN}/storage/${pkg.cover_image_path}`
                    }
                    alt={pkg.title}
                    onError={hideIfBroken}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                ) : null}
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-lake/15 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-lake">
                    {categoryLabels[pkg.category] || pkg.category}
                  </span>
                  {pkg.is_featured && (
                    <span className="rounded-full bg-sun/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sun">
                      Featured
                    </span>
                  )}
                </div>

                <h2 className="mb-1 font-display text-lg font-semibold text-white">{pkg.title}</h2>
                <p className="mb-4 line-clamp-2 text-sm text-slate-400">{pkg.description}</p>

                <ul className="mb-4 space-y-1 font-mono text-xs text-slate-400">
                  <li>· {pkg.duration_minutes} min</li>
                  <li>· {pkg.included_photos} retouched photos</li>
                  <li>· {pkg.turnaround_days} day turnaround</li>
                </ul>

                {/* Price + CTA */}
                <div className="mt-auto flex items-center justify-between border-t border-lake/10 pt-4">
                  <div>
                    <div className="font-display text-2xl font-semibold text-white">${pkg.base_price}</div>
                    <div className="text-xs text-slate-500">{pkg.deposit_percent}% deposit</div>
                  </div>
                  <Link
                    to={`/portal/book/${pkg.slug}`}
                    className="rounded-md bg-sun px-3 py-2 text-xs font-semibold text-navy transition hover:bg-sun-hover active:scale-[0.98]"
                  >
                    Book shoot
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  )
}