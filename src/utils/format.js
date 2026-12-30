const currency0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const currency2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const number = new Intl.NumberFormat('en-US')
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

export const formatCurrency = (v, decimals = 0) => (decimals ? currency2 : currency0).format(v)
export const formatNumber = (v) => number.format(v)
export const formatCompact = (v) => compact.format(v)
export const formatPercent = (v, digits = 1) => `${v > 0 ? '+' : ''}${v.toFixed(digits)}%`

export function formatDate(value, opts = { month: 'short', day: 'numeric', year: 'numeric' }) {
  // Date-only strings (YYYY-MM-DD) are parsed as local dates to avoid timezone shifts.
  const d = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + 'T00:00:00') : new Date(value)
  return d.toLocaleDateString('en-US', opts)
}

export function timeAgo(iso) {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export const initials = (name) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
