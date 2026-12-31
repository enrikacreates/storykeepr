import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/lib/auth'
import { Loading } from '@/components/shared/Loading'

export function AuthGuard() {
  const { user, loading } = useAuth()

  if (loading) {
    return <Loading />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
