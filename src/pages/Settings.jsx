import { useMemo, useState } from 'react'
import { Check, Monitor, Moon, RotateCcw, Save, Sun } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import Field from '../components/ui/Field.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { useProfile } from '../context/ProfileContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { validateEmail, validateName } from '../utils/validation.js'

const TIMEZONES = ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Karachi', 'Asia/Dubai', 'Asia/Singapore', 'Australia/Sydney']
const BIO_MAX = 200

function validate(values) {
  const errors = {}
  const name = validateName(values.name)
  if (name) errors.name = name
  const email = validateEmail(values.email)
  if (email) errors.email = email
  if (!values.company.trim()) errors.company = 'Company is required.'
  if (values.phone && !/^\+?[\d\s()-]{7,20}$/.test(values.phone.trim())) errors.phone = 'Enter a valid phone number, for example +1 555 0100.'
  if (values.website && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(values.website.trim())) errors.website = 'Enter a full URL starting with http:// or https://'
  if (values.bio.length > BIO_MAX) errors.bio = `Bio must be ${BIO_MAX} characters or fewer.`
  return errors
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-slate-900 ${
          checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>
  )
}

export default function Settings() {
  const { theme, setTheme } = useTheme()
  const { profile, setProfile } = useProfile()
  const toast = useToast()
  const initial = useMemo(() => ({ phone: '', website: '', ...profile }), [profile])
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [prefs, setPrefs] = useState({ weekly: true, payments: true, product: false })

  const errors = validate(values)
  const showError = (k) => (touched[k] || submitted ? errors[k] : undefined)
  const dirty = JSON.stringify(values) !== JSON.stringify(initial)

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }))
  const inputProps = (k) => ({
    id: `s-${k}`,
    value: values[k],
    onChange: set(k),
    onBlur: blur(k),
    'aria-invalid': !!showError(k),
    'aria-describedby': showError(k) ? `s-${k}-error` : undefined,
    className: `input ${showError(k) ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500' : ''}`,
  })

  const onSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length) {
      document.getElementById(`s-${Object.keys(errors)[0]}`)?.focus()
      return
    }
    setSaving(true)
    // Simulated request: nothing leaves the browser.
    setTimeout(() => {
      const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]))
      setProfile(clean)
      setValues(clean)
      setSaving(false)
      setSubmitted(false)
      setTouched({})
      toast('Profile saved (demo only, stored in memory)')
    }, 600)
  }

  const reset = () => {
    setValues(initial)
    setTouched({})
    setSubmitted(false)
  }

  return (
    <>
      <PageHeader title="Settings" description="Update your profile and appearance preferences." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile */}
        <form className="card lg:col-span-2" onSubmit={onSubmit} noValidate aria-labelledby="profile-title">
          <div className="border-b border-slate-200 p-5 dark:border-slate-800">
            <h2 id="profile-title" className="text-base font-semibold">
              Profile
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">This information is shown to other admins in the workspace.</p>
          </div>

          <div className="space-y-5 p-5">
            <div className="flex items-center gap-4">
              <Avatar name={values.name.trim() || '?'} size="lg" />
              <div>
                <p className="font-medium">{values.name.trim() || 'Your name'}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{values.role}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Full name" htmlFor="s-name" error={showError('name')} required>
                <input {...inputProps('name')} autoComplete="name" />
              </Field>
              <Field label="Email address" htmlFor="s-email" error={showError('email')} required>
                <input {...inputProps('email')} type="email" autoComplete="email" />
              </Field>
              <Field label="Company" htmlFor="s-company" error={showError('company')} required>
                <input {...inputProps('company')} autoComplete="organization" />
              </Field>
              <Field label="Role" htmlFor="s-role" hint="Contact an owner to change your role.">
                <input id="s-role" className="input cursor-not-allowed bg-slate-50 text-slate-500 dark:bg-slate-800/60" value={values.role} readOnly />
              </Field>
              <Field label="Phone" htmlFor="s-phone" error={showError('phone')} hint="Optional">
                <input {...inputProps('phone')} type="tel" autoComplete="tel" placeholder="+1 555 0100" />
              </Field>
              <Field label="Website" htmlFor="s-website" error={showError('website')} hint="Optional">
                <input {...inputProps('website')} type="url" placeholder="https://example.com" />
              </Field>
              <Field label="Timezone" htmlFor="s-timezone">
                <select {...inputProps('timezone')}>
                  {TIMEZONES.map((tz) => (
                    <option key={tz}>{tz}</option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Bio" htmlFor="s-bio" error={showError('bio')}>
              <textarea {...inputProps('bio')} rows={3} />
              <p className={`mt-1 text-right text-xs ${values.bio.length > BIO_MAX ? 'text-rose-600' : 'text-slate-400'}`}>
                {values.bio.length}/{BIO_MAX}
              </p>
            </Field>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-end dark:border-slate-800">
            {submitted && Object.keys(errors).length > 0 && (
              <p className="text-sm text-rose-600 sm:mr-auto dark:text-rose-400" role="alert">
                Please fix {Object.keys(errors).length} field{Object.keys(errors).length > 1 ? 's' : ''} before saving.
              </p>
            )}
            <button type="button" className="btn-secondary" onClick={reset} disabled={!dirty || saving}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button type="submit" className="btn-primary" disabled={!dirty || saving}>
              {saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Save className="h-4 w-4" />}
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>

        <div className="space-y-6">
          {/* Appearance */}
          <section className="card p-5" aria-labelledby="appearance-title">
            <h2 id="appearance-title" className="text-base font-semibold">
              Appearance
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Choose light or dark mode. Your choice is saved in this browser.</p>
            <div className="mt-4 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Theme">
              {[
                { id: 'light', label: 'Light', icon: Sun, preview: 'bg-white border-slate-200', bar: 'bg-slate-200' },
                { id: 'dark', label: 'Dark', icon: Moon, preview: 'bg-slate-900 border-slate-700', bar: 'bg-slate-700' },
              ].map(({ id, label, icon: Icon, preview, bar }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={theme === id}
                  onClick={() => setTheme(id)}
                  className={`relative rounded-xl border-2 p-2 text-left transition ${
                    theme === id ? 'border-brand-500' : 'border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className={`h-16 rounded-lg border p-2 ${preview}`}>
                    <div className={`h-2 w-1/2 rounded ${bar}`} />
                    <div className={`mt-1.5 h-2 w-3/4 rounded ${bar}`} />
                    <div className="mt-1.5 h-2 w-1/3 rounded bg-brand-500" />
                  </div>
                  <span className="mt-2 flex items-center gap-1.5 text-sm font-medium">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  {theme === id && (
                    <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn-ghost mt-3 w-full text-xs"
              onClick={() => {
                localStorage.removeItem('theme')
                setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
                toast('Theme now follows your system setting', 'info')
              }}
            >
              <Monitor className="h-3.5 w-3.5" />
              Match system setting
            </button>
          </section>

          {/* Notifications */}
          <section className="card p-5" aria-labelledby="prefs-title">
            <h2 id="prefs-title" className="text-base font-semibold">
              Email notifications
            </h2>
            <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
              <Toggle checked={prefs.weekly} onChange={(v) => setPrefs((p) => ({ ...p, weekly: v }))} label="Weekly summary" description="A digest of key metrics every Monday." />
              <Toggle checked={prefs.payments} onChange={(v) => setPrefs((p) => ({ ...p, payments: v }))} label="Failed payments" description="Alert when a subscription payment fails." />
              <Toggle checked={prefs.product} onChange={(v) => setPrefs((p) => ({ ...p, product: v }))} label="Product updates" description="News about new dashboard features." />
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
