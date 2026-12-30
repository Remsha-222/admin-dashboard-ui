import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, Pencil, Plus, Trash2, Users as UsersIcon } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import SearchInput from '../components/ui/SearchInput.jsx'
import SortableHeader from '../components/ui/SortableHeader.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import Pagination from '../components/ui/Pagination.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import Modal from '../components/ui/Modal.jsx'
import Field from '../components/ui/Field.jsx'
import useSortableData from '../hooks/useSortableData.js'
import { useToast } from '../context/ToastContext.jsx'
import { USER_STATUSES, toISODate, users as seedUsers } from '../data/sampleData.js'
import { USER_CSV_COLUMNS } from '../data/columns.js'
import { downloadCSV } from '../utils/csv.js'
import { formatDate } from '../utils/format.js'
import { validateEmail, validateName } from '../utils/validation.js'

const EMPTY_FORM = { name: '', email: '', status: 'Pending', plan: 'Starter' }

function UserFormModal({ open, initial, onClose, onSave, existingEmails }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setForm(initial ?? EMPTY_FORM)
      setErrors({})
    }
  }, [open, initial])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const next = { name: validateName(form.name), email: validateEmail(form.email) }
    const email = form.email.trim().toLowerCase()
    if (!next.email && existingEmails.has(email) && email !== initial?.email) next.email = 'A user with this email already exists.'
    setErrors(next)
    if (next.name || next.email) return
    onSave({ ...form, name: form.name.trim(), email })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit user' : 'Add user'}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" type="submit" form="user-form">
            {initial ? 'Save changes' : 'Add user'}
          </button>
        </>
      }
    >
      <form id="user-form" className="space-y-4" onSubmit={submit} noValidate>
        <Field label="Full name" htmlFor="u-name" error={errors.name} required>
          <input id="u-name" className="input" value={form.name} onChange={set('name')} aria-invalid={!!errors.name} autoFocus />
        </Field>
        <Field label="Email" htmlFor="u-email" error={errors.email} hint="Use an example.com address for demo users." required>
          <input id="u-email" type="email" className="input" value={form.email} onChange={set('email')} aria-invalid={!!errors.email} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Status" htmlFor="u-status">
            <select id="u-status" className="input" value={form.status} onChange={set('status')}>
              {USER_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Plan" htmlFor="u-plan">
            <select id="u-plan" className="input" value={form.plan} onChange={set('plan')}>
              {['Starter', 'Pro', 'Business'].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>
        </div>
      </form>
    </Modal>
  )
}

export default function Users() {
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState(seedUsers)
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [status, setStatus] = useState('All')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [editing, setEditing] = useState(null) // null = closed, {} = new, user = edit
  const [deleting, setDeleting] = useState(null)

  // Keep the topbar search in sync with this page.
  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setQuery(q)
  }, [searchParams])

  const onQueryChange = (v) => {
    setQuery(v)
    setSearchParams(v ? { q: v } : {}, { replace: true })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.filter(
      (u) => (status === 'All' || u.status === status) && (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)),
    )
  }, [data, query, status])

  const { sorted, sort, requestSort } = useSortableData(filtered, { key: 'joined', direction: 'desc' })

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  useEffect(() => setPage(1), [query, status, pageSize])

  const counts = useMemo(() => {
    const c = { All: data.length }
    USER_STATUSES.forEach((s) => (c[s] = data.filter((u) => u.status === s).length))
    return c
  }, [data])

  const exportCSV = () => {
    downloadCSV(`users-${toISODate(new Date())}.csv`, sorted, USER_CSV_COLUMNS)
    toast(`Exported ${sorted.length} user${sorted.length === 1 ? '' : 's'} to CSV`)
  }

  const save = (values) => {
    if (editing?.id) {
      setData((list) => list.map((u) => (u.id === editing.id ? { ...u, ...values } : u)))
      toast(`Updated ${values.name}`)
    } else {
      const maxId = Math.max(...data.map((u) => Number(u.id.split('-')[1])), 1000)
      setData((list) => [{ id: `USR-${maxId + 1}`, joined: toISODate(new Date()), ...values }, ...list])
      toast(`Added ${values.name}`)
    }
    setEditing(null)
  }

  const confirmDelete = () => {
    setData((list) => list.filter((u) => u.id !== deleting.id))
    toast(`Deleted ${deleting.name}`)
    setDeleting(null)
  }

  const clearFilters = () => {
    onQueryChange('')
    setStatus('All')
  }

  const closeEditor = useCallback(() => setEditing(null), [])
  const cancelDelete = useCallback(() => setDeleting(null), [])
  const existingEmails = useMemo(() => new Set(data.map((u) => u.email)), [data])

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage the sample customer accounts of the fictional Orbitly workspace."
        actions={
          <>
            <button className="btn-secondary" onClick={exportCSV} disabled={!sorted.length}>
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button className="btn-primary" onClick={() => setEditing({})}>
              <Plus className="h-4 w-4" />
              Add user
            </button>
          </>
        }
      />

      <div className="card overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between dark:border-slate-800">
          <SearchInput value={query} onChange={onQueryChange} placeholder="Search by name or email…" className="md:w-80" label="Search users" />
          <div className="flex items-center gap-2">
            <label htmlFor="status-filter" className="text-sm text-slate-500 dark:text-slate-400">
              Status
            </label>
            <select id="status-filter" className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
              {['All', ...USER_STATUSES].map((s) => (
                <option key={s} value={s}>
                  {s} ({counts[s]})
                </option>
              ))}
            </select>
          </div>
        </div>

        {pageRows.length === 0 ? (
          <EmptyState
            icon={UsersIcon}
            title="No users match your filters"
            description={query ? `Nothing found for "${query}". Try a different name or email, or clear the filters.` : 'Try a different status filter.'}
            action={
              <button className="btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/40">
                  <tr>
                    <SortableHeader label="Name" sortKey="name" sort={sort} onSort={requestSort} />
                    <SortableHeader label="Email" sortKey="email" sort={sort} onSort={requestSort} className="hidden md:table-cell" />
                    <SortableHeader label="Status" sortKey="status" sort={sort} onSort={requestSort} />
                    <SortableHeader label="Date" sortKey="joined" sort={sort} onSort={requestSort} className="hidden sm:table-cell" />
                    <th scope="col" className="th text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pageRows.map((u) => (
                    <tr key={u.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="td">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 dark:text-slate-100">{u.name}</p>
                            <p className="truncate text-xs text-slate-500 md:hidden dark:text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="td hidden text-slate-600 md:table-cell dark:text-slate-400">{u.email}</td>
                      <td className="td">
                        <StatusBadge status={u.status} />
                      </td>
                      <td className="td hidden text-slate-600 sm:table-cell dark:text-slate-400">{formatDate(u.joined)}</td>
                      <td className="td text-right">
                        <div className="inline-flex gap-1">
                          <button className="icon-btn h-8 w-8" onClick={() => setEditing(u)} aria-label={`Edit ${u.name}`} title="Edit">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            className="icon-btn h-8 w-8 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                            onClick={() => setDeleting(u)}
                            aria-label={`Delete ${u.name}`}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={currentPage} pageSize={pageSize} total={sorted.length} onPageChange={setPage} onPageSizeChange={setPageSize} />
          </>
        )}
      </div>

      <UserFormModal
        open={editing !== null}
        initial={editing?.id ? editing : null}
        onClose={closeEditor}
        onSave={save}
        existingEmails={existingEmails}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete user?"
        description={deleting ? `${deleting.name} will be removed from this demo session. Reloading the page restores the sample data.` : ''}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </>
  )
}
