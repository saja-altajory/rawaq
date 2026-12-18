import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { homePath, useAuth } from '../context/AuthContext'

function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-on-surface-secondary">
      <Loader2 className="w-6 h-6 animate-spin" aria-label="جاري التحميل" />
    </div>
  )
}

export function ProtectedRoute({ role }) {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) return <FullPageLoader />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <Navigate to={homePath(user.role)} replace />
  return <Outlet />
}

export function GuestRoute() {
  const { user, ready } = useAuth()
  if (!ready) return <FullPageLoader />
  if (user) return <Navigate to={homePath(user.role)} replace />
  return <Outlet />
}

export function HomeRedirect() {
  const { user, ready } = useAuth()
  if (!ready) return <FullPageLoader />
  return <Navigate to={user ? homePath(user.role) : '/login'} replace />
}
