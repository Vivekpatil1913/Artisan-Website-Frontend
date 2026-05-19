import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAdminAuth } from '../../context/useAdminAuth'
import { AdminButton } from '../../ui/AdminButton'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { AdminHelpText, AdminInput, AdminLabel } from '../../ui/AdminInput'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const { login } = useAdminAuth()
  const [email, setEmail] = useState('superadmin@artisan.com')
  const [password, setPassword] = useState('Admin@123')
  const [loading, setLoading] = useState(false)

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-admin-primary p-4 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(209,139,31,0.22)_0%,rgba(45,50,90,0)_60%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="relative w-full max-w-md">
        <div className="mb-4 text-center">
          <p className="font-heading text-2xl font-semibold tracking-tight">Artisan</p>
          <p className="mt-1 text-sm text-white/75">Admin Portal</p>
        </div>

        <AdminCard className="bg-white text-admin-text">
          <AdminCardHeader
            title="Sign in"
            subtitle="Access operations, moderation, and platform controls."
          />

          <div className="mt-5 space-y-4">
            <div className="space-y-2">
              <AdminLabel htmlFor="admin-email">Email</AdminLabel>
              <AdminInput
                id="admin-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
              />
            </div>

            <div className="space-y-2">
              <AdminLabel htmlFor="admin-password">Password</AdminLabel>
              <AdminInput
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
              <AdminHelpText>
                Demo MFA OTP: <span className="font-semibold text-admin-primary">123456</span>
              </AdminHelpText>
            </div>

            <div className="pt-1">
              <AdminButton
                className="w-full"
                loading={loading}
                onClick={async () => {
                  try {
                    setLoading(true)
                    await login({ email, password })
                    navigate('/admin/mfa-verify')
                  } catch (err) {
                    toast.error(err.message || 'Login failed')
                  } finally {
                    setLoading(false)
                  }
                }}
              >
                Continue
              </AdminButton>
            </div>

            <div className="rounded-xl bg-admin-bg p-3 text-xs text-admin-text-secondary ring-1 ring-admin-border/80">
              Demo accounts: <span className="font-medium">superadmin@artisan.com</span>, ops@artisan.com, finance@artisan.com,
              support@artisan.com
            </div>
          </div>
        </AdminCard>
      </div>
    </div>
  )
}

