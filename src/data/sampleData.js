/**
 * SAMPLE DATA ONLY.
 * Everything in this file is generated for a fictional subscription business ("Orbitly").
 * Names are random combinations, emails use reserved example domains (RFC 2606),
 * and every number is synthetic. None of it represents real people or real business results.
 */

// Small deterministic PRNG so the demo looks the same on every load.
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20261207)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const between = (min, max) => Math.floor(rand() * (max - min + 1)) + min

const DAY = 24 * 60 * 60 * 1000
const today = new Date()
today.setHours(0, 0, 0, 0)
const daysAgo = (n) => new Date(today.getTime() - n * DAY)
export const toISODate = (d) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const FIRST = ['Avery', 'Jordan', 'Riley', 'Morgan', 'Casey', 'Quinn', 'Rowan', 'Skyler', 'Harper', 'Emery', 'Sage', 'Reese', 'Parker', 'Dakota', 'Finley', 'Kai', 'Noa', 'Rui', 'Amara', 'Imani', 'Lior', 'Mika', 'Teo', 'Zuri', 'Ines', 'Arjun', 'Leila', 'Tomas', 'Yara', 'Bao']
const LAST = ['Fernwood', 'Ashby', 'Calloway', 'Draper', 'Ellison', 'Fairbank', 'Galloway', 'Hollins', 'Ivers', 'Juniper', 'Kestrel', 'Lark', 'Merriweather', 'Northcott', 'Oakley', 'Pembrook', 'Quill', 'Rosedale', 'Stellan', 'Thorne', 'Underhill', 'Vance', 'Wilder', 'Yarrow']
const DOMAINS = ['example.com', 'example.org', 'example.net']
const PLANS = [
  { name: 'Starter', price: 19 },
  { name: 'Pro', price: 49 },
  { name: 'Business', price: 129 },
]
export const USER_STATUSES = ['Active', 'Pending', 'Inactive', 'Suspended']
const USER_STATUS_WEIGHTS = ['Active', 'Active', 'Active', 'Active', 'Active', 'Pending', 'Pending', 'Inactive', 'Inactive', 'Suspended']

// ---------- Users ----------
const usedEmails = new Set()
export const users = Array.from({ length: 87 }, (_, i) => {
  const first = pick(FIRST)
  const last = pick(LAST)
  let email = `${first}.${last}`.toLowerCase() + '@' + pick(DOMAINS)
  if (usedEmails.has(email)) email = `${first}.${last}${i}`.toLowerCase() + '@' + pick(DOMAINS)
  usedEmails.add(email)
  return {
    id: `USR-${String(1001 + i)}`,
    name: `${first} ${last}`,
    email,
    status: pick(USER_STATUS_WEIGHTS),
    plan: pick(PLANS).name,
    joined: toISODate(daysAgo(between(1, 540))),
  }
})

// ---------- Orders ----------
export const ORDER_STATUSES = ['Pending', 'Completed', 'Cancelled']
const ORDER_STATUS_WEIGHTS = ['Completed', 'Completed', 'Completed', 'Completed', 'Pending', 'Pending', 'Cancelled']
const PAYMENT = ['Visa •• 4242', 'Mastercard •• 4444', 'Amex •• 0005', 'Bank transfer', 'PayPal']
const CYCLES = ['Monthly', 'Monthly', 'Annual']

export const orders = Array.from({ length: 58 }, (_, i) => {
  const customer = pick(users)
  const plan = pick(PLANS)
  const cycle = pick(CYCLES)
  const amount = cycle === 'Annual' ? plan.price * 10 : plan.price
  const date = new Date(daysAgo(between(0, 90)).getTime() + between(8, 20) * 60 * 60 * 1000 + between(0, 59) * 60 * 1000)
  return {
    id: `ORD-${String(24001 + i)}`,
    customer: customer.name,
    email: customer.email,
    plan: plan.name,
    cycle,
    amount,
    status: pick(ORDER_STATUS_WEIGHTS),
    payment: pick(PAYMENT),
    date: date.toISOString(),
  }
}).sort((a, b) => (a.date < b.date ? 1 : -1))

// ---------- Daily metrics (last 365 days) ----------
export const dailyMetrics = (() => {
  const out = []
  let mrr = 31000
  for (let n = 364; n >= 0; n--) {
    const d = daysAgo(n)
    const weekday = d.getDay()
    const weekendDip = weekday === 0 || weekday === 6 ? 0.7 : 1
    const signups = Math.round((between(8, 22) + (364 - n) / 30) * weekendDip)
    const churned = Math.round(between(1, 6) * weekendDip)
    mrr += signups * 42 - churned * 45 + between(-60, 90)
    const revenue = Math.round((mrr / 30) * (0.88 + rand() * 0.24))
    out.push({ date: toISODate(d), revenue, signups, churned, mrr })
  }
  return out
})()

// ---------- Activity feed ----------
const now = Date.now()
const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString()
export const recentActivity = [
  { id: 1, type: 'upgrade', text: 'upgraded from Pro to Business', who: users[3].name, at: minsAgo(4) },
  { id: 2, type: 'signup', text: 'started a 14-day trial on Starter', who: users[11].name, at: minsAgo(18) },
  { id: 3, type: 'payment', text: 'paid invoice ORD-24003 ($129.00)', who: users[7].name, at: minsAgo(42) },
  { id: 4, type: 'cancel', text: 'cancelled their Pro subscription', who: users[21].name, at: minsAgo(95) },
  { id: 5, type: 'signup', text: 'created an account', who: users[30].name, at: minsAgo(160) },
  { id: 6, type: 'payment', text: 'switched to annual billing', who: users[14].name, at: minsAgo(260) },
]

// ---------- Notifications ----------
export const initialNotifications = [
  { id: 1, title: 'Payment failed', body: `A card payment for ${users[5].name} was declined (sample).`, at: minsAgo(7), read: false, tone: 'danger' },
  { id: 2, title: 'New Business signup', body: `${users[12].name} subscribed to the Business plan.`, at: minsAgo(36), read: false, tone: 'success' },
  { id: 3, title: 'Weekly report ready', body: 'The demo weekly revenue summary has been generated.', at: minsAgo(180), read: false, tone: 'info' },
  { id: 4, title: 'Trial ending soon', body: '12 sample trials end in the next 3 days.', at: minsAgo(60 * 20), read: true, tone: 'warning' },
  { id: 5, title: 'Scheduled maintenance', body: 'Fictional maintenance window on Sunday, 02:00 to 03:00.', at: minsAgo(60 * 48), read: true, tone: 'info' },
]

export const currentAdmin = {
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  role: 'Administrator',
  company: 'Orbitly (fictional)',
  timezone: 'UTC',
  bio: 'Runs operations for the Orbitly demo workspace.',
}
