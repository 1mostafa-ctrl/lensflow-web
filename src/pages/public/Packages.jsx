// File purpose: public packages catalog with category filter tabs and scroll-reveal cards.

import { useEffect, useState } from 'react'                            // React hooks.
import { Link } from 'react-router-dom'                                // Routing.
import { motion } from 'framer-motion'                                 // Motion for tabs + card reveals.
import { toast } from 'react-toastify'                                 // Error toasts.
import api from '../../api/client'                                       // Axios instance.

// Backend origin — must match VITE_API_URL without the /api/v1 part.
const BACKEND_ORIGIN = import.meta.env.VITE_BACKEND_ORIGIN
  || (import.meta.env.VITE_API_URL ? new URL(import.meta.env.VITE_API_URL).origin : 'http://127.0.0.1:8000')  // Fallback for local dev.

const categories = [                                                   // Filter tab definitions.
  { key: 'all', label: 'All' },                                        // Show every package.
  { key: 'automotive', label: 'Automotive' },                          // Cars.
  { key: 'motorcycle', label: 'Motorcycle' },                          // Bikes.
  { key: 'real_estate', label: 'Real Estate' },                        // Property.
]

const categoryLabels = {                                               // Human-readable badge labels.
  automotive: 'Automotive',
  motorcycle: 'Motorcycle',
  real_estate: 'Real Estate',
}

export default function Packages() {                                   // Public catalog page.
  const [packages, setPackages] = useState([])                         // Fetched packages.
  const [loading, setLoading] = useState(true)                         // Loading flag.
  const [active, setActive] = useState('all')                          // Currently selected category tab.

  useEffect(() => {                                                    // Fetch once on mount.
    let cancelled = false                                              // Unmount guard.
    api.get('/packages')                                               // GET /api/v1/packages
      .then((res) => { if (!cancelled) setPackages(res.data.data.items || []) })  // Store items array.
      .catch(() => toast.error('Could not load packages.'))            // Toast on failure.
      .finally(() => { if (!cancelled) setLoading(false) })            // Stop loading.
    return () => { cancelled = true }                                  // Cleanup guard.
  }, [])

  const visible = active === 'all'                                     // If "All" selected...
    ? packages                                                         // ...show everything...
    : packages.filter((p) => p.category === active)                    // ...else filter by category.

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Page heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Shoot Packages</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pick a package, pick a date, and we’ll take care of the rest.
        </p>
      </div>

      {/* Category filter tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c.key}
            onClick={() => setActive(c.key)}
            className={`relative rounded-full px-4 py-1.5 text-sm transition ${
              active === c.key ? 'text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {/* Sliding dark pill behind the active tab */}
            {active === c.key && (
              <motion.span
                layoutId="activeFilterPill"
                className="absolute inset-0 -z-10 rounded-full bg-slate-900"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            {c.label}
          </button>
        ))}
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-lg border border-slate-200 bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && visible.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No packages in this category yet.
        </div>
      )}

      {/* Package cards grid */}
      {!loading && visible.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((pkg, index) => (
            <motion.article
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}                           // Start slightly below.
              whileInView={{ opacity: 1, y: 0 }}                        // Reveal when scrolled into view.
              viewport={{ once: true }}                                 // Reveal only once (no re-hide).
              transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}  // Stagger per card.
              className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition duration-200 ease-in-out hover:-translate-y-0.5 hover:border-slate-900 hover:shadow-[0_0_0_3px_rgba(15,23,42,0.06)]"
            >
              {/* Cover image or fallback gradient */}
              <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                {pkg.cover_image_path ? (
                  <img
                    src={
                      pkg.cover_image_path.startsWith('http')
                        ? pkg.cover_image_path                     // External URL — use as-is.
                        : `${BACKEND_ORIGIN}/storage/${pkg.cover_image_path}` // Local file — absolute backend URL.
                    }
                    alt={pkg.title}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    onError={(e) => { e.currentTarget.style.display = 'none' }} // Hide broken placeholder paths.
                  />
                ) : null}
              </div>

              {/* Card body */}
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {categoryLabels[pkg.category] || pkg.category}
                  </span>
                  {pkg.is_featured && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                      Featured
                    </span>
                  )}
                </div>

                <h2 className="mb-1 text-lg font-semibold text-slate-900">{pkg.title}</h2>
                <p className="mb-4 line-clamp-2 text-sm text-slate-600">{pkg.description}</p>

                {/* Specs list */}
                <ul className="mb-4 space-y-1 text-xs text-slate-600">
                  <li>• {pkg.duration_minutes} min shoot</li>
                  <li>• {pkg.included_photos} retouched photos</li>
                  <li>• {pkg.turnaround_days} business day turnaround</li>
                </ul>

                {/* Price + CTA */}
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <div className="text-xl font-semibold text-slate-900">${pkg.base_price}</div>
                    <div className="text-xs text-slate-500">{pkg.deposit_percent}% deposit to book</div>
                  </div>
                  <Link
                    to={`/portal/book/${pkg.slug}`}
                    className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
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