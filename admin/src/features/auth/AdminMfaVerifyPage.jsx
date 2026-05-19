import { useState } from 'react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAdminAuth } from '../../context/useAdminAuth'
import { AdminButton } from '../../ui/AdminButton'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { AdminBadge } from '../../ui/AdminBadge'
import { AdminOtpInput } from '../../ui/AdminOtpInput'

export default function AdminMfaVerifyPage() {
  const navigate = useNavigate()
  const { verifyMfa, mfaPendingUser, isAdminAuthenticated } = useAdminAuth()
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(30)

  useEffect(() => {
    // If MFA is done and admin is authenticated, allow redirect to dashboard.
    // Only send back to login when BOTH are missing (prevents redirect loop after verify).
    if (!mfaPendingUser && !isAdminAuthenticated) navigate('/admin/login')
  }, [mfaPendingUser, isAdminAuthenticated, navigate])

  useEffect(() => {
    const id = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-admin-primary p-4 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(85%_70%_at_50%_0%,rgba(209,139,31,0.24)_0%,rgba(45,50,90,0)_62%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="relative w-full max-w-md">
        <div className="mb-4 text-center">
          <p className="font-heading text-2xl font-semibold tracking-tight">Artisan</p>
          <p className="mt-1 text-sm text-white/75">Multi‑factor verification</p>
        </div>

        <AdminCard className="bg-white text-admin-text">
          <AdminCardHeader
            title="Verify your access"
            subtitle="Enter the 6‑digit code sent to your admin channel."
            action={<AdminBadge tone="gold">MFA</AdminBadge>}
          />

          <div className="mt-5 space-y-4">
            <AdminOtpInput value={otp} onChange={setOtp} disabled={loading} />

            <div className="flex items-center justify-between text-xs text-admin-text-secondary">
              <span>
                Resend in <span className="font-semibold text-admin-primary">{secondsLeft}s</span>
              </span>
              <button
                type="button"
                className="font-semibold text-admin-primary hover:text-admin-primary-dark disabled:opacity-40"
                disabled={secondsLeft > 0}
                onClick={() => setSecondsLeft(30)}
              >
                Resend code
              </button>
            </div>

            {/* Sticky CTA to prevent mobile/overflow clipping */}
            <div className="sticky bottom-0 -mx-5 mt-2 border-t border-admin-border bg-white px-5 pb-1 pt-4">
              <AdminButton
                className="w-full"
                loading={loading}
                disabled={String(otp || '').replace(/\D/g, '').length !== 6}
                onClick={async () => {
                  try {
                    setLoading(true)
                    await verifyMfa({ otp })
                    navigate('/admin/dashboard')
                  } catch (err) {
                    toast.error(err.message || 'Verification failed')
                  } finally {
                    setLoading(false)
                  }
                }}
              >
                Verify &amp; Login
              </AdminButton>
            </div>
          </div>
        </AdminCard>
      </div>
    </div>
  )
}

