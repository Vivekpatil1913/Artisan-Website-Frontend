import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function OnboardingGuard() {
  const { sellerStatus, loading } = useAuth()
  if (loading) return <div className="p-6">Loading...</div>

  if (sellerStatus === 'approved') return <Navigate to="/" replace />
  if (sellerStatus === 'rejected') return <Navigate to="/rejected" replace />
  if (sellerStatus === 'suspended') return <Navigate to="/auth/login" replace />
  if (sellerStatus === 'pending_verification') return <Navigate to="/verification-pending" replace />
  return <Outlet />
}

