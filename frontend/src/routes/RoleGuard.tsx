import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function RoleGuard({ allow }: { allow: string[] }) {
  const { hasRole } = useAuth()

  if (!hasRole(allow)) {
    return <Navigate to="/403" replace />
  }

  return <Outlet />
}
