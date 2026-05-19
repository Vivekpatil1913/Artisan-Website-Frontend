import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function PublicRoute() {
  const { isAuthenticated, sellerStatus } = useAuth()

  if (!isAuthenticated) return <Outlet />
  if (sellerStatus === 'approved') return <Navigate to="/dashboard" replace />
  if (sellerStatus === 'rejected') return <Navigate to="/rejected" replace />
  if (sellerStatus === 'suspended') return <Navigate to="/auth/login" replace />
  if (sellerStatus === 'pending_verification') {
    return <Navigate to="/verification-pending" replace />
  }
  return <Navigate to="/onboarding" replace />
}
