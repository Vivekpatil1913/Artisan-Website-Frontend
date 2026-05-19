import { Navigate, Outlet } from 'react-router-dom'
import { useAdminAuth } from '../context/useAdminAuth'

export function AdminProtectedRoute() {
  const { isAdminAuthenticated } = useAdminAuth()
  if (!isAdminAuthenticated) return <Navigate to="/admin/login" replace />
  return <Outlet />
}

