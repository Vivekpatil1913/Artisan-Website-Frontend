import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ApprovalGuard() {
  const { sellerStatus, loading } = useAuth()
  if (loading) return <div className="p-6">Loading...</div>
  if (sellerStatus === 'rejected') return <Navigate to="/rejected" replace />
  if (sellerStatus !== 'approved') return <Navigate to="/verification-pending" replace />
  return <Outlet />
}

