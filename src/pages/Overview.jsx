import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  CreditCard,
  DollarSign,
  Download,
  Megaphone,
  ShoppingCart,
  TrendingDown,
  UserPlus,
  Users as UsersIcon,
  XCircle,
  Zap,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { dailyMetrics, recentActivity, toISODate, users } from '../data/sampleData.js'
import { formatCompact, formatCurrency, formatDate, formatNumber, formatPercent, timeAgo } from '../utils/format.js'
import { useTheme } from '../context/ThemeContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { downloadCSV } from '../utils/csv.js'
import { USER_CSV_COLUMNS } from '../data/columns.js'

const PRESETS = [
  { id: '7d', label: '7D', days: 7 },
  { id: '30d', label: '30D', days: 30 },
  { id: '90d', label: '90D', days: 90 },
  { id: '12m', label: '12M', days: 365 },
]
const METRICS = [
  { id: 'revenue', label: 'Revenue', format: (v) => formatCurrency(v) },
  { id: 'signups', label: 'Signups', format: (v) => formatNumber(v) },
]

const FIRST_DATE = dailyMetrics[0].date
const LAST_DATE = dailyMetrics[dailyMetrics.length - 1].date

function shiftDate(iso, days) {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

function summarize(rows) {
  if (!rows.length) return null
  const revenue = rows.reduce((s, r) => s + r.revenue, 0)
  const signups = rows.reduce((s, r) => s + r.signups, 0)
  const churned = rows.reduce((s, r) => s + r.churned, 0)
  const mrr = rows[rows.length - 1].mrr
  const startSubs = Math.round(rows[0].mrr / 44)
  const churnRate = startSubs ? (churned / startSubs) * 100 : 0
  return { revenue, signups, churnRate, mrr }
}

const pctChange = (cur, prev) => (prev ? ((cur - prev) / prev) * 100 : 0)

// Weekly buckets keep long ranges readable.
function bucket(rows) {
  if (rows.length <= 120) return rows
  const out = []
  for (let i = 0; i < rows.length; i += 7) {
    const chunk = rows.slice(i, i + 7)
    out.push({
      date: chunk[0].date,
      revenue: chunk.reduce((s, r) => s + r.revenue, 0),
      signups: chunk.reduce((s, r) => s + r.signups, 0),
    })
  }
  return out
}

function KpiCard({ title, value, change, icon: Icon, invert = false, hint }) {
  const good = invert ? change <= 0 : change >= 0
  const Arrow = change >= 0 ? ArrowUpRight : ArrowDownRight
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium ${
            good
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
          }`}
        >
          <Arrow className="h-3 w-3" />
          {formatPercent(change)}
        </span>
        <span className="text-slate-500 dark:text-slate-400">{hint}</span>
      </div>
    </div>
  )
}

function ChartTooltip({ active, payload, metric }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  const m = METRICS.find((x) => x.id === metric)
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="text-slate-500 dark:text-slate-400">{formatDate(p.date)}</p>
      <p className="mt-0.5 text-sm font-semibold">
        {m.label}: {m.format(p[metric])}
      </p>
    </div>
  )
}

const ACTIVITY_ICONS = {
  upgrade: { icon: Zap, cls: 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400' },
  signup: { icon: UserPlus, cls: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400' },
  payment: { icon: CreditCard, cls: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400' },
  cancel: { icon: XCircle, cls: 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400' },
}

export default function Overview() {
  const { theme } = useTheme()
  const toast = useToast()
  const navigate = useNavigate()
  const [preset, setPreset] = useState('30d')
  const [custom, setCustom] = useState({ from: shiftDate(LAST_DATE, -29), to: LAST_DATE })
  const [metric, setMetric] = useState('revenue')

  const range = useMemo(() => {
    if (preset === 'custom') return custom
    const days = PRESETS.find((p) => p.id === preset).days
    return { from: shiftDate(LAST_DATE, -(days - 1)), to: LAST_DATE }
  }, [preset, custom])

  const validRange = range.from && range.to && range.from <= range.to
  const rows = useMemo(
    () => (validRange ? dailyMetrics.filter((r) => r.date >= range.from && r.date <= range.to) : []),
    [range, validRange],
  )
  const prevRows = useMemo(() => {
    if (!rows.length) return []
    const len = rows.length
    const prevTo = shiftDate(rows[0].date, -1)
    const prevFrom = shiftDate(prevTo, -(len - 1))
    return dailyMetrics.filter((r) => r.date >= prevFrom && r.date <= prevTo)
  }, [rows])

  const cur = summarize(rows)
  const prev = summarize(prevRows)
  const chartData = useMemo(() => bucket(rows), [rows])
  const weekly = chartData !== rows

  const axisColor = theme === 'dark' ? '#64748b' : '#94a3b8'
  const gridColor = theme === 'dark' ? '#1e293b' : '#f1f5f9'
  const rangeLabel = `vs previous ${rows.length} days`

  const quickActions = [
    { label: 'Add user', desc: 'Invite a new team member', icon: UserPlus, onClick: () => navigate('/users') },
    {
      label: 'Export users',
      desc: 'Download all users as CSV',
      icon: Download,
      onClick: () => {
        downloadCSV(`users-all-${LAST_DATE}.csv`, users, USER_CSV_COLUMNS)
        toast(`Exported ${users.length} sample users to CSV`)
      },
    },
    { label: 'Review orders', desc: 'See pending payments', icon: ShoppingCart, onClick: () => navigate('/orders?status=Pending') },
    { label: 'Announcement', desc: 'Notify all subscribers', icon: Megaphone, onClick: () => toast('Demo only: no announcement was sent', 'info') },
  ]

  return (
    <>
      <PageHeader
        title="Overview"
        description="A snapshot of the fictional Orbitly subscription business. All figures are sample data."
      />

      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
        <KpiCard title="Total revenue" value={cur ? formatCurrency(cur.revenue) : '—'} change={cur && prev ? pctChange(cur.revenue, prev.revenue) : 0} icon={DollarSign} hint={rangeLabel} />
        <KpiCard title="Monthly recurring revenue" value={cur ? formatCurrency(cur.mrr) : '—'} change={cur && prev ? pctChange(cur.mrr, prev.mrr) : 0} icon={CreditCard} hint={rangeLabel} />
        <KpiCard title="New subscribers" value={cur ? formatNumber(cur.signups) : '—'} change={cur && prev ? pctChange(cur.signups, prev.signups) : 0} icon={UsersIcon} hint={rangeLabel} />
        <KpiCard title="Churn rate" value={cur ? `${cur.churnRate.toFixed(2)}%` : '—'} change={cur && prev ? pctChange(cur.churnRate, prev.churnRate) : 0} icon={TrendingDown} invert hint={rangeLabel} />
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Chart */}
        <section className="card flex flex-col p-5 xl:col-span-2" aria-labelledby="chart-title">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 id="chart-title" className="text-base font-semibold">
                {METRICS.find((m) => m.id === metric).label} over time
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {validRange ? `${formatDate(range.from)} – ${formatDate(range.to)}` : 'Pick a valid date range'}
                {weekly && ' · weekly totals'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800" role="tablist" aria-label="Metric">
                {METRICS.map((m) => (
                  <button
                    key={m.id}
                    role="tab"
                    aria-selected={metric === m.id}
                    onClick={() => setMetric(m.id)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                      metric === m.id ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800" role="group" aria-label="Date range">
                {[...PRESETS, { id: 'custom', label: 'Custom' }].map((p) => (
                  <button
                    key={p.id}
                    aria-pressed={preset === p.id}
                    onClick={() => setPreset(p.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      preset === p.id ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {p.id === 'custom' ? (
                      <span className="inline-flex items-center gap-1">
                        <CalendarRange className="h-3 w-3" />
                        {p.label}
                      </span>
                    ) : (
                      p.label
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {preset === 'custom' && (
            <div className="mt-4 flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                From
                <input
                  type="date"
                  className="input mt-1 w-40"
                  min={FIRST_DATE}
                  max={custom.to || LAST_DATE}
                  value={custom.from}
                  onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))}
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                To
                <input
                  type="date"
                  className="input mt-1 w-40"
                  min={custom.from || FIRST_DATE}
                  max={LAST_DATE}
                  value={custom.to}
                  onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))}
                />
              </label>
              {!validRange && <p className="pb-2 text-xs text-rose-600">The start date must be on or before the end date.</p>}
            </div>
          )}

          <div className="mt-5 h-72 min-h-72 flex-1">
            {chartData.length === 0 ? (
              <EmptyState icon={CalendarRange} title="No data for this range" description={`Sample data covers ${formatDate(FIRST_DATE)} to ${formatDate(LAST_DATE)}.`} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(d) => formatDate(d, { month: 'short', day: 'numeric' })}
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    tickFormatter={(v) => (metric === 'revenue' ? `$${formatCompact(v)}` : formatCompact(v))}
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={56}
                  />
                  <Tooltip content={<ChartTooltip metric={metric} />} cursor={{ stroke: axisColor, strokeDasharray: '4 4' }} />
                  <Area type="monotone" dataKey={metric} stroke="#6366f1" strokeWidth={2} fill="url(#fillMetric)" activeDot={{ r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Recent activity */}
        <section className="card flex flex-col" aria-labelledby="activity-title">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 id="activity-title" className="text-base font-semibold">
              Recent activity
            </h2>
            <Link to="/users" className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
              View users
            </Link>
          </div>
          <ul className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
            {recentActivity.map((a) => {
              const { icon: Icon, cls } = ACTIVITY_ICONS[a.type]
              return (
                <li key={a.id} className="flex items-start gap-3 px-5 py-3.5">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${cls}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{a.who}</span>{' '}
                      <span className="text-slate-600 dark:text-slate-400">{a.text}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{timeAgo(a.at)}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      {/* Quick actions */}
      <section className="mt-6" aria-labelledby="qa-title">
        <h2 id="qa-title" className="mb-3 text-base font-semibold">
          Quick actions
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map(({ label, desc, icon: Icon, onClick }) => (
            <button
              key={label}
              onClick={onClick}
              className="card group flex items-center gap-4 p-4 text-left transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none dark:hover:border-brand-500/40"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-slate-800 dark:text-slate-300">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{desc}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
