import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'

// Pages are code-split so the chart library only loads with the Overview page.
const Overview = lazy(() => import('./pages/Overview.jsx'))
const Users = lazy(() => import('./pages/Users.jsx'))
const Orders = lazy(() => import('./pages/Orders.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

function PageLoader() {
  return (
    <div className="flex h-64 items-center justify-center" role="status" aria-label="Loading">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600 dark:border-slate-700 dark:border-t-brand-400" />
    </div>
  )
}

const page = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
)

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={page(Overview)} />
        <Route path="users" element={page(Users)} />
        <Route path="orders" element={page(Orders)} />
        <Route path="settings" element={page(Settings)} />
        <Route path="overview" element={<Navigate to="/" replace />} />
        <Route path="*" element={page(NotFound)} />
      </Route>
    </Routes>
  )
}
