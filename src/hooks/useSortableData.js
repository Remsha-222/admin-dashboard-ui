import { useMemo, useState } from 'react'

/** Sorts rows by a key. Clicking the same key flips direction. */
export default function useSortableData(rows, initial = { key: null, direction: 'asc' }) {
  const [sort, setSort] = useState(initial)

  const sorted = useMemo(() => {
    if (!sort.key) return rows
    const dir = sort.direction === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const av = a[sort.key]
      const bv = b[sort.key]
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
      return String(av).localeCompare(String(bv), undefined, { sensitivity: 'base', numeric: true }) * dir
    })
  }, [rows, sort])

  const requestSort = (key) =>
    setSort((s) => ({ key, direction: s.key === key && s.direction === 'asc' ? 'desc' : 'asc' }))

  return { sorted, sort, requestSort }
}
