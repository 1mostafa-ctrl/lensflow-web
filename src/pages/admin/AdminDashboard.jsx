// File purpose: admin dashboard — KPIs, 30-day revenue/booking charts (dark Recharts), top packages, recent.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import {
  Bar, BarChart, CartesianGrid, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { toast } from 'react-toastify'
import api from '../../api/client'
import StatusBadge from '../../components/StatusBadge'

/* ---------- Count-up helpers ---------- */

function CurrencyCountUp({ value }) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => `$${Math.round(v).toLocaleString('en-US')}`)
  useEffect(() => {
    const controls = animate(mv, Number(value) || 0, { duration: 0.5, ease: 'easeOut' })
    return () => controls.stop()
  }, [value, mv])
  return <motion.span>{text}</motion.span>
}

function NumberCountUp({ value }) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString('en-US'))
  useEffect(() => {
    const controls = animate(mv, Number(value) || 0, { duration: 0.5, ease: 'easeOut' })
    return () => controls.stop()
  }, [value, mv])
  return <motion.span>{text}</motion.span>
}

/* ---------- Small building blocks ---------- */

function KpiCard({ label, value, hint }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-4 backdrop-blur-xl"
    >
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-lake">{label}</div>
      <div className="mt-2 font-display text-2xl font-semibold text-white">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </motion.div>
  )
}

function Card({ title, children, footer }) {
  return (
    <div className="rounded-2xl border border-lake/20 bg-navy-surface/40 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-white">{title}</h3>
        {footer}
      </div>
      {children}
    </div>
  )
}

/* ---------- Custom Recharts tooltip — dark navy surface ---------- */

function ChartTooltip({ active, payload, label, labelFormatter, valueFormatter }) {
  if (!active || !payload || !payload.length) return null
  const formattedLabel = labelFormatter ? labelFormatter(label) : label
  return (
    <div className="rounded-lg border border-lake/30 bg-navy px-3 py-2 text-xs shadow-2xl">
      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-lake">{formattedLabel}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="font-medium text-white">
          {valueFormatter ? valueFormatter(entry.value, entry.name) : `${entry.name}: ${entry.value}`}
        </div>
      ))}
    </div>
  )
}

function shortDate(iso) {
  if (!iso) return ''
  return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    api.get('/admin/dashboard')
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
            <div key={n} className="h-24 animate-pulse rounded-2xl border border-lake/10 bg-navy-surface/40 motion-reduce:animate-none" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-lake/10 bg-navy-surface/40 motion-reduce:animate-none" />
      </div>
    )
  }

  if (!data) {
    return <div className="rounded-2xl border border-dashed border-lake/20 bg-navy/40 p-10 text-center text-slate-400">No dashboard data.</div>
  }

  const kpis = data.kpis
  const statusEntries = Object.entries(data.status_breakdown || {})

  // Shared Recharts palette
  const gridStroke = '#80B4E3'
  const gridOpacity = 0.15
  const axisTick = { fill: '#94A3B8', fontSize: 11 }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-lake">Overview</div>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-white">Studio command center</h1>
        <p className="mt-1 text-sm text-slate-400">KPIs, revenue trends, and recent activity.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Monthly revenue" value={<CurrencyCountUp value={kpis.monthly_revenue} />} />
        <KpiCard label="Active shoots"   value={<NumberCountUp value={kpis.active_shoots} />} />
        <KpiCard label="Pending proofs"  value={<NumberCountUp value={kpis.pending_proofs} />} />
        <KpiCard label="Total clients"   value={<NumberCountUp value={kpis.total_clients} />} />
        <KpiCard label="Total bookings"  value={<NumberCountUp value={kpis.total_bookings} />} />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Revenue — last 30 days">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.revenue_last_30_days}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} strokeOpacity={gridOpacity} />
              <XAxis dataKey="date" tickFormatter={shortDate} interval={4} tick={axisTick} stroke="#80B4E3" strokeOpacity={0.25} />
              <YAxis tick={axisTick} tickFormatter={(v) => `$${v}`} stroke="#80B4E3" strokeOpacity={0.25} />
              <Tooltip
                content={<ChartTooltip labelFormatter={shortDate} valueFormatter={(v) => `$${v}`} />}
                cursor={{ stroke: '#80B4E3', strokeOpacity: 0.2 }}
              />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#FEDF17"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#FEDF17', stroke: '#0D2143', strokeWidth: 2 }}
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
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} strokeOpacity={gridOpacity} />
              <XAxis dataKey="date" tickFormatter={shortDate} interval={4} tick={axisTick} stroke="#80B4E3" strokeOpacity={0.25} />
              <YAxis allowDecimals={false} tick={axisTick} stroke="#80B4E3" strokeOpacity={0.25} />
              <Tooltip
                content={<ChartTooltip labelFormatter={shortDate} valueFormatter={(v) => `${v} booking${v === 1 ? '' : 's'}`} />}
                cursor={{ fill: '#80B4E3', fillOpacity: 0.1 }}
              />
              <Bar
                dataKey="count"
                fill="#80B4E3"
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
        <Card title="Top packages">
          {data.top_packages.length === 0 ? (
            <div className="text-sm text-slate-400">No packages yet.</div>
          ) : (
            <ul className="space-y-2">
              {data.top_packages.map((p) => (
                <li key={p.id} className="flex items-center justify-between border-b border-lake/10 pb-2 last:border-0 last:pb-0">
                  <div>
                    <div className="text-sm font-medium text-white">{p.title}</div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{p.category.replace('_', ' ')}</div>
                  </div>
                  <div className="font-mono text-sm text-sun">{p.bookings_count}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Bookings by status">
          {statusEntries.length === 0 ? (
            <div className="text-sm text-slate-400">No bookings yet.</div>
          ) : (
            <ul className="space-y-2">
              {statusEntries.map(([status, count]) => (
                <li key={status} className="flex items-center justify-between">
                  <StatusBadge status={status} dark />
                  <span className="font-mono text-sm text-slate-300">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Recent bookings"
          footer={<Link to="/admin/bookings" className="text-xs text-lake transition hover:text-white">View all →</Link>}
        >
          {data.recent_bookings.length === 0 ? (
            <div className="text-sm text-slate-400">No bookings yet.</div>
          ) : (
            <ul className="space-y-2">
              {data.recent_bookings.map((b) => (
                <li key={b.id} className="border-b border-lake/10 pb-2 last:border-0 last:pb-0">
                  <Link to={`/admin/bookings/${b.id}`} className="block rounded-md p-1 -m-1 transition hover:bg-lake/5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs text-slate-400">{b.reference_code}</div>
                        <div className="text-sm text-white">{b.client?.name}</div>
                        <div className="text-xs text-slate-500">{b.package?.title}</div>
                      </div>
                      <StatusBadge status={b.status} dark />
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