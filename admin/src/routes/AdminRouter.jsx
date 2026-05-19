import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { AdminProtectedRoute } from './AdminProtectedRoute'
import { RoleGuard } from './RoleGuard'
import AdminLoginPage from '../features/auth/AdminLoginPage'
import AdminMfaVerifyPage from '../features/auth/AdminMfaVerifyPage'
import AdminDashboardPage from '../features/dashboard/AdminDashboardPage'
import SellerVerificationPage from '../features/sellers/SellerVerificationPage'
import AdminProductsPage from '../features/products/AdminProductsPage'
import AdminOrdersPage from '../features/orders/AdminOrdersPage'
import AdminEnquiryPage from '../features/enquiry/AdminEnquiryPage'
import AdminEarningsPage from '../features/earnings/AdminEarningsPage'
import AdminPayoutsPage from '../features/earnings/AdminPayoutsPage'
import AdminSupportPage from '../features/support/AdminSupportPage'
import AdminSettingsPage from '../features/settings/AdminSettingsPage'

export function AdminRouter() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLoginPage />} />
      <Route path="/mfa-verify" element={<AdminMfaVerifyPage />} />

      <Route element={<AdminProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<AdminDashboardPage />} />
          <Route element={<RoleGuard allowedRoles={['SUPER', 'OPS']} />}>
            <Route path="/sellers" element={<SellerVerificationPage />} />
            <Route path="/products" element={<AdminProductsPage />} />
            <Route path="/products/moderation" element={<AdminProductsPage initialStatus="pending" />} />
            <Route path="/orders" element={<AdminOrdersPage />} />
          </Route>
          <Route element={<RoleGuard allowedRoles={['SUPER', 'OPS', 'SUPPORT']} />}>
            <Route path="/enquiry" element={<AdminEnquiryPage />} />
          </Route>
          <Route element={<RoleGuard allowedRoles={['SUPER', 'FINANCE']} />}>
            <Route path="/earnings" element={<AdminEarningsPage />} />
            <Route path="/payouts" element={<AdminPayoutsPage />} />
          </Route>
          <Route element={<RoleGuard allowedRoles={['SUPER', 'SUPPORT']} />}>
            <Route path="/support" element={<AdminSupportPage />} />
          </Route>
          <Route element={<RoleGuard allowedRoles={['SUPER']} />}>
            <Route path="/settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/admin/login" replace />} />
    </Routes>
  )
}

