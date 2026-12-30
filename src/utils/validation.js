export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateName(v) {
  const s = v.trim()
  if (!s) return 'Name is required.'
  if (s.length < 2) return 'Name must be at least 2 characters.'
  if (s.length > 60) return 'Name must be 60 characters or fewer.'
  if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(s)) return 'Use letters, spaces, apostrophes or hyphens only.'
  return ''
}

export function validateEmail(v) {
  const s = v.trim()
  if (!s) return 'Email is required.'
  if (!EMAIL_RE.test(s)) return 'Enter a valid email address.'
  return ''
}
