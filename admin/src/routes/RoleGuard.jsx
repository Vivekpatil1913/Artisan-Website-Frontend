import { Navigate, Outlet } from 'react-router-dom'
import { useAdminAuth } from '../context/useAdminAuth'
import AdminAccessDeniedPage from '../features/auth/AdminAccessDeniedPage'

export function RoleGuard({ allowedRoles = [] }) {
  const { adminUser, hasRole } = useAdminAuth()
  if (!adminUser) return <Navigate to="/admin/login" replace />
  if (!allowedRoles.length || hasRole(allowedRoles)) return <Outlet />
  return <AdminAccessDeniedPage />
}

