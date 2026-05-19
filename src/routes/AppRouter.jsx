import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthLayout } from '../layouts/AuthLayout'
import { AuthenticatedLayout } from '../layouts/AuthenticatedLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { PublicRoute } from './PublicRoute'
import { ApprovalGuard } from './ApprovalGuard'
import { OnboardingGuard } from './OnboardingGuard'
import { AdminRouter } from '../../admin/src/routes/AdminRouter'

const LoginPage = lazy(() => import('../features/auth/LoginPage'))
const RegisterPage = lazy(() => import('../features/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('../features/auth/ForgotPasswordPage'))
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage'))
const OnboardingPage = lazy(() => import('../features/onboarding/OnboardingPage'))
const VerificationPendingPage = lazy(() =>
  import('../features/onboarding/VerificationPendingPage'),
)
const ProductsPage = lazy(() => import('../features/products/ProductsPage'))
const SellerAddProduct = lazy(() => import('../features/products/SellerAddProduct'))
const OrdersPage = lazy(() => import('../features/orders/OrdersPage'))
const EarningsPage = lazy(() => import('../features/earnings/EarningsPage'))
const EnquiriesPage = lazy(() => import('../features/enquiry/EnquiriesPage'))
const ProfilePage = lazy(() => import('../features/profile/ProfilePage'))
const SupportPage = lazy(() => import('../features/support/SupportPage'))
const RejectedStatusPage = lazy(() => import('../features/onboarding/RejectedStatusPage'))
const SellerLandingPage = lazy(() => import('../features/landing/SellerLandingPage'))

export function AppRouter() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <Routes>
        {/* Public landing — opens first when app runs */}
        <Route path="/" element={<SellerLandingPage />} />
        <Route path="/seller-landing" element={<Navigate to="/" replace />} />

        <Route path="/admin/*" element={<AdminRouter />} />

        <Route element={<PublicRoute />}>
          <Route path="/auth" element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="forgot" element={<ForgotPasswordPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AuthenticatedLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            <Route element={<OnboardingGuard />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
            </Route>

            <Route path="/verification-pending" element={<VerificationPendingPage />} />
            <Route path="/rejected" element={<RejectedStatusPage />} />

            <Route element={<ApprovalGuard />}>
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/seller/add-product" element={<SellerAddProduct />} />
              <Route path="/seller/edit-product/:id" element={<SellerAddProduct />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/earnings" element={<EarningsPage />} />
              <Route path="/enquiries" element={<EnquiriesPage />} />
              <Route path="/support" element={<SupportPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
