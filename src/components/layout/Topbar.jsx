import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Moon, Search, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'
import NotificationPanel from './NotificationPanel.jsx'
import Avatar from '../ui/Avatar.jsx'
import { useProfile } from '../../context/ProfileContext.jsx'

export default function Topbar({ onMenuClick }) {
  const { profile: admin } = useProfile()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const onSubmit = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/users?q=${encodeURIComponent(q)}` : '/users')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/80">
      <button className="icon-btn lg:hidden" onClick={onMenuClick} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>

      <form onSubmit={onSubmit} className="relative hidden max-w-md flex-1 sm:block" role="search">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users by name or email…"
          aria-label="Search users"
          className="input bg-slate-50 pl-9 dark:bg-slate-800/60"
        />
      </form>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <span className="hidden rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800 md:inline dark:bg-amber-500/15 dark:text-amber-300">
          Sample data
        </span>
        <button
          className="icon-btn sm:hidden"
          onClick={() => navigate('/users')}
          aria-label="Search users"
        >
          <Search className="h-5 w-5" />
        </button>
        <button
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        <NotificationPanel />
        <div className="ml-1 flex items-center gap-3 border-l border-slate-200 pl-3 dark:border-slate-800">
          <Avatar name={admin.name} />
          <div className="hidden leading-tight md:block">
            <p className="text-sm font-medium">{admin.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{admin.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
