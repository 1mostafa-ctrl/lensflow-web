// File purpose: admin dashboard — KPIs, 30-day charts, top packages, status breakdown, recent bookings.

import { useEffect, useState } from 'react'                            // Hooks.
import { Link } from 'react-router-dom'                                // Routing.
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'  // Count-up animation.
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'                                                       // Chart components.
import { toast } from 'react-toastify'                                 // Toasts.
import api from '../../api/client'                                       // Axios instance.
import StatusBadge from '../../components/StatusBadge'                 // Status pill.

// ---------- Count-up helpers (0.5s easeOut — per animation plan) ----------

function CurrencyCountUp({ value }) {                                   // Animates $0 → $value.
  const mv = useMotionValue(0)                                          // Motion value drives the number.
  const text = useTransform(mv, (v) => `$${Math.round(v).toLocaleString('en-US')}`)  // $ formatted string.
  useEffect(() => {                                                     // Start animation on mount/value change.
    const controls = animate(mv, Number(value) || 0, { duration: 0.5, ease: 'easeOut' })
    return () => controls.stop()                                        // Cleanup if unmounted mid-animation.
  }, [value, mv])
  return <motion.span>{text}</motion.span>                              // Render MotionValue text.
}

function NumberCountUp({ value }) {                                     // Animates 0 → value with separators.
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString('en-US'))
  useEffect(() => {
    const controls = animate(mv, Number(value) || 0, { duration: 0.5, ease: 'easeOut' })
    return () => controls.stop()
  }, [value, mv])
  return <motion.span>{text}</motion.span>
}

// ---------- Small building blocks ----------

function KpiCard({ label, value, hint }) {                              // One KPI card.
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}                                    // Subtle fade-up on load.
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-lg border border-slate-200 bg-white p-4"
    >
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-slate-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </motion.div>
  )
}

function Card({ title, children, footer }) {                            // Generic card wrapper.
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {footer}
      </div>
      {children}
    </div>
  )
}

// Format "2026-12-20" as "Dec 20"
function shortDate(iso) {                                               // Compact date label.
  if (!iso) return ''
  return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function AdminDashboard() {                              // Page component.
  const [data, setData] = useState(null)                                // Dashboard payload.
  const [loading, setLoading] = useState(true)                          // Loading flag.

  useEffect(() => {                                                     // Fetch once on mount.
    let cancelled = false
    api.get('/admin/dashboard')                                         // GET /admin/dashboard.
      .then((res) => { if (!cancelled) setData(res.data.data) })
      .catch((err) => { if (!cancelled) toast.error(err?.response?.data?.message || 'Could not load dashboard.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
      </div>
    )
  }

  if (!data) {                                                          // Nothing loaded.
    return <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">No dashboard data.</div>
  }

  const kpis = data.kpis                                                // Shortcut.
  const statusEntries = Object.entries(data.status_breakdown || {})     // [[status, count], ...]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500">Studio KPIs, revenue trends, and recent activity.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Monthly revenue" value={<CurrencyCountUp value={kpis.monthly_revenue} />} />
        <KpiCard label="Active shoots" value={<NumberCountUp value={kpis.active_shoots} />} />
        <KpiCard label="Pending proofs" value={<NumberCountUp value={kpis.pending_proofs} />} />
        <KpiCard label="Total clients" value={<NumberCountUp value={kpis.total_clients} />} />
        <KpiCard label="Total bookings" value={<NumberCountUp value={kpis.total_bookings} />} />
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Revenue — last 30 days">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.revenue_last_30_days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tickFormatter={shortDate}
                interval={4}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                labelFormatter={(l) => shortDate(l)}
                formatter={(v) => [`$${v}`, 'Revenue']}
              />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#0f172a"
                strokeWidth={2}
                dot={false}
                isAnimationActive
                animationDuration={700}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Bookings — last 30 days">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.bookings_last_30_days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tickFormatter={shortDate}
                interval={4}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip labelFormatter={(l) => shortDate(l)} formatter={(v) => [v, 'Bookings']} />
              <Bar
                dataKey="count"
                fill="#0f172a"
                radius={[4, 4, 0, 0]}
                isAnimationActive
                animationDuration={700}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Top packages */}
        <Card title="Top packages">
          {data.top_packages.length === 0 ? (
            <div className="text-sm text-slate-500">No packages yet.</div>
          ) : (
            <ul className="space-y-2">
              {data.top_packages.map((p) => (
                <li key={p.id} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <div>
                    <div className="text-sm font-medium text-slate-900">{p.title}</div>
                    <div className="text-xs capitalize text-slate-500">{p.category.replace('_', ' ')}</div>
                  </div>
                  <div className="text-sm font-medium text-slate-700">{p.bookings_count}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Status breakdown */}
        <Card title="Bookings by status">
          {statusEntries.length === 0 ? (
            <div className="text-sm text-slate-500">No bookings yet.</div>
          ) : (
            <ul className="space-y-2">
              {statusEntries.map(([status, count]) => (
                <li key={status} className="flex items-center justify-between">
                  <StatusBadge status={status} />
                  <span className="text-sm font-medium text-slate-700">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent bookings */}
        <Card
          title="Recent bookings"
          footer={<Link to="/admin/bookings" className="text-xs text-slate-500 hover:text-slate-900">View all →</Link>}
        >
          {data.recent_bookings.length === 0 ? (
            <div className="text-sm text-slate-500">No bookings yet.</div>
          ) : (
            <ul className="space-y-2">
              {data.recent_bookings.map((b) => (
                <li key={b.id} className="border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <Link to={`/admin/bookings/${b.id}`} className="block rounded-md p-1 -m-1 hover:bg-slate-50">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs text-slate-700">{b.reference_code}</div>
                        <div className="text-sm text-slate-900">{b.client?.name}</div>
                        <div className="text-xs text-slate-500">{b.package?.title}</div>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}