import { useCallback, useRef, useState } from 'react'
import { AlertCircle, Bell, BellOff, CheckCheck, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react'
import useClickOutside from '../../hooks/useClickOutside.js'
import { initialNotifications } from '../../data/sampleData.js'
import { timeAgo } from '../../utils/format.js'

const TONES = {
  danger: { icon: AlertCircle, cls: 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400' },
  success: { icon: CheckCircle2, cls: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400' },
  warning: { icon: AlertTriangle, cls: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400' },
  info: { icon: Info, cls: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400' },
}

export default function NotificationPanel() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(initialNotifications)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close, open)

  const unread = items.filter((n) => !n.read).length
  const markAll = () => setItems((list) => list.map((n) => ({ ...n, read: true })))
  const markOne = (id) => setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))
  const remove = (id) => setItems((list) => list.filter((n) => n.id !== id))

  return (
    <div className="relative" ref={ref}>
      <button
        className="icon-btn relative"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white ring-2 ring-white dark:ring-slate-900">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="card fixed inset-x-3 top-16 z-50 overflow-hidden shadow-xl sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-semibold">Notifications</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{unread ? `${unread} unread` : 'You are all caught up'}</p>
            </div>
            <button className="btn-ghost px-2 py-1 text-xs" onClick={markAll} disabled={!unread}>
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          </div>
          {items.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <BellOff className="h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-medium">No notifications</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">New alerts will show up here.</p>
            </div>
          ) : (
            <ul className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto sm:max-h-96 dark:divide-slate-800">
              {items.map((n) => {
                const { icon: Icon, cls } = TONES[n.tone] ?? TONES.info
                return (
                  <li
                    key={n.id}
                    className={`group relative flex gap-3 px-4 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${n.read ? '' : 'bg-brand-50/40 dark:bg-brand-500/5'}`}
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${cls}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <button className="min-w-0 flex-1 text-left" onClick={() => markOne(n.id)}>
                      <p className="flex items-center gap-2 text-sm font-medium">
                        {n.title}
                        {!n.read && <span className="h-2 w-2 rounded-full bg-brand-500" aria-label="Unread" />}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.at)}</p>
                    </button>
                    <button
                      onClick={() => remove(n.id)}
                      className="self-start rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-slate-600 focus:opacity-100 dark:hover:text-slate-200"
                      aria-label={`Dismiss ${n.title}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
