import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LayoutGrid, List, PackageSearch } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import SearchInput from '../components/ui/SearchInput.jsx'
import SortableHeader from '../components/ui/SortableHeader.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import Pagination from '../components/ui/Pagination.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import useSortableData from '../hooks/useSortableData.js'
import { ORDER_STATUSES, orders } from '../data/sampleData.js'
import { formatCurrency, formatDate } from '../utils/format.js'

const TABS = ['All', ...ORDER_STATUSES]

function OrderCard({ o }) {
  return (
    <article className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{o.id}</p>
          <p className="mt-0.5 truncate font-medium">{o.customer}</p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{o.email}</p>
        </div>
        <StatusBadge status={o.status} />
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Plan</dt>
          <dd className="mt-0.5 font-medium">
            {o.plan} · {o.cycle}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Date</dt>
          <dd className="mt-0.5 font-medium">{formatDate(o.date, { month: 'short', day: 'numeric' })}</dd>
        </div>
        <div className="text-right">
          <dt className="text-slate-500 dark:text-slate-400">Amount</dt>
          <dd className="mt-0.5 text-sm font-semibold tabular-nums">{formatCurrency(o.amount, 2)}</dd>
        </div>
      </dl>
    </article>
  )
}

export default function Orders() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialStatus = TABS.includes(searchParams.get('status')) ? searchParams.get('status') : 'All'
  const [status, setStatus] = useState(initialStatus)
  const [query, setQuery] = useState('')
  const [view, setView] = useState('table')
  const [page, setPage] = useState(1)
  const pageSize = 10

  useEffect(() => {
    const s = searchParams.get('status')
    setStatus(TABS.includes(s) ? s : 'All')
  }, [searchParams])

  const selectTab = (s) => {
    setStatus(s)
    setSearchParams(s === 'All' ? {} : { status: s }, { replace: true })
  }

  const counts = useMemo(() => {
    const c = { All: orders.length }
    ORDER_STATUSES.forEach((s) => (c[s] = orders.filter((o) => o.status === s).length))
    return c
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter(
      (o) =>
        (status === 'All' || o.status === status) &&
        (!q || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.email.toLowerCase().includes(q)),
    )
  }, [status, query])

  const { sorted, sort, requestSort } = useSortableData(filtered, { key: 'date', direction: 'desc' })
  useEffect(() => setPage(1), [status, query])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const filteredTotal = filtered.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.amount, 0)

  return (
    <>
      <PageHeader
        title="Orders"
        description="Sample subscription orders from the last 90 days. Not real transactions."
        actions={
          <div className="hidden rounded-lg bg-slate-100 p-0.5 md:inline-flex dark:bg-slate-800" role="group" aria-label="Layout">
            {[
              { id: 'table', icon: List, label: 'Table view' },
              { id: 'cards', icon: LayoutGrid, label: 'Card view' },
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setView(id)}
                aria-pressed={view === id}
                aria-label={label}
                title={label}
                className={`rounded-md p-1.5 ${view === id ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        }
      />

      {/* Status filter tabs */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="inline-flex gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900" role="tablist" aria-label="Filter by status">
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={status === t}
                onClick={() => selectTab(t)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${
                  status === t ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {t}
                <span
                  className={`rounded-full px-1.5 text-xs tabular-nums ${
                    status === t ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {counts[t]}
                </span>
              </button>
            ))}
          </div>
        </div>
        <SearchInput value={query} onChange={setQuery} placeholder="Search order ID or customer…" className="lg:w-72" label="Search orders" />
      </div>

      {pageRows.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={PackageSearch}
            title={`No ${status === 'All' ? '' : status.toLowerCase() + ' '}orders found`}
            description={query ? `No orders match "${query}" with this status.` : 'There are no orders with this status yet.'}
            action={
              <button
                className="btn-secondary"
                onClick={() => {
                  setQuery('')
                  selectTab('All')
                }}
              >
                Show all orders
              </button>
            }
          />
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
            {sorted.length} order{sorted.length === 1 ? '' : 's'} · {formatCurrency(filteredTotal, 2)} billed (excluding cancelled)
          </p>

          {/* Table: md+ when table view is selected */}
          <div className={`card overflow-hidden ${view === 'table' ? 'hidden md:block' : 'hidden'}`}>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/40">
                  <tr>
                    <SortableHeader label="Order" sortKey="id" sort={sort} onSort={requestSort} />
                    <SortableHeader label="Customer" sortKey="customer" sort={sort} onSort={requestSort} />
                    <SortableHeader label="Plan" sortKey="plan" sort={sort} onSort={requestSort} className="hidden lg:table-cell" />
                    <SortableHeader label="Date" sortKey="date" sort={sort} onSort={requestSort} />
                    <SortableHeader label="Status" sortKey="status" sort={sort} onSort={requestSort} />
                    <SortableHeader label="Amount" sortKey="amount" sort={sort} onSort={requestSort} className="text-right [&>button]:flex-row-reverse" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pageRows.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="td font-mono text-xs text-slate-600 dark:text-slate-400">{o.id}</td>
                      <td className="td">
                        <p className="font-medium">{o.customer}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{o.payment}</p>
                      </td>
                      <td className="td hidden text-slate-600 lg:table-cell dark:text-slate-400">
                        {o.plan} · {o.cycle}
                      </td>
                      <td className="td text-slate-600 dark:text-slate-400">{formatDate(o.date)}</td>
                      <td className="td">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className={`td text-right font-semibold tabular-nums ${o.status === 'Cancelled' ? 'text-slate-400 line-through' : ''}`}>
                        {formatCurrency(o.amount, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={currentPage} pageSize={pageSize} total={sorted.length} onPageChange={setPage} />
          </div>

          {/* Cards: always on mobile, and on md+ when card view is selected */}
          <div className={view === 'table' ? 'md:hidden' : ''}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {pageRows.map((o) => (
                <OrderCard key={o.id} o={o} />
              ))}
            </div>
            <div className="card mt-4 overflow-hidden">
              <Pagination page={currentPage} pageSize={pageSize} total={sorted.length} onPageChange={setPage} />
            </div>
          </div>
        </>
      )}
    </>
  )
}
