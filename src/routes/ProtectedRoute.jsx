import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute() {
  const { isAuthenticated, loading, sellerStatus, logout } = useAuth()
  const location = useLocation()
  if (loading) return <div className="p-6">Loading...</div>
  if (!isAuthenticated) return <Navigate to="/auth/login" replace />
  if (sellerStatus === 'suspended') {
    logout()
    return <Navigate to="/auth/login" replace />
  }

  const pathname = location.pathname
  const lockedSellerRoutes = [
    '/products',
    '/orders',
    '/earnings',
    '/enquiries',
    '/support',
  ]
  const alwaysAllowedPaths = [
    '/dashboard',
    '/onboarding',
    '/verification-pending',
    '/profile',
    '/rejected',
  ]

  if (sellerStatus !== 'approved') {
    // Let ApprovalGuard handle locked module redirects.
    if (lockedSellerRoutes.includes(pathname)) return <Outlet />
    if (!alwaysAllowedPaths.includes(pathname)) {
      if (sellerStatus === 'rejected') return <Navigate to="/rejected" replace />
      if (sellerStatus === 'pending_verification') {
        return <Navigate to="/verification-pending" replace />
      }
      return <Navigate to="/onboarding" replace />
    }
  }

  return <Outlet />
}
