import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onboardingService } from '../../services/onboarding.service'
import { useAuth } from '../../context/AuthContext'
import { VerificationPendingCard } from '../../components/ui/VerificationPendingCard'
import { Button } from '../../components/ui/Button'
import { HorizontalOnboardingStepper } from '../../components/ui/HorizontalOnboardingStepper'

export default function VerificationPendingPage() {
  const navigate = useNavigate()
  const { user, refreshUser } = useAuth()
  const [refData, setRefData] = useState({
    referenceId: user?.referenceId || null,
    estimatedApprovalTime: user?.estimatedApprovalTime || null,
  })
  const [lastCheckedAt, setLastCheckedAt] = useState(null)
  const [polling, setPolling] = useState(false)

  useEffect(() => {
    let mounted = true
    // Poll approval status to automatically unlock after admin verification.
    const interval = setInterval(async () => {
      setPolling(true)
      const res = await onboardingService.checkSellerApprovalStatus()
      if (!mounted) return
      setRefData((prev) => ({
        referenceId: res.data.referenceId || prev.referenceId,
        estimatedApprovalTime: res.data.estimatedApprovalTime || prev.estimatedApprovalTime,
      }))
      // If approved, reload guard will redirect; for better UX, navigate now.
      if (res.data.sellerStatus === 'approved') {
        await refreshUser()
        navigate('/dashboard')
      }
      if (res.data.sellerStatus === 'rejected') {
        await refreshUser()
        navigate('/rejected')
      }
      setLastCheckedAt(new Date())
      setPolling(false)
    }, 10000)

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [navigate, refreshUser])

  return (
    <div className="min-h-[calc(100svh-2rem)] bg-cream px-2 py-6 md:px-6">
      <div className="mx-auto max-w-[900px] space-y-5">
        <div className="rounded-[24px] bg-white p-5 shadow-card">
          <HorizontalOnboardingStepper currentStep={5} />
        </div>

        <div className="space-y-5 rounded-[24px] bg-white p-5 shadow-card">
        <div className="rounded-2xl border border-border-gray p-3">
          <div className="mb-2 flex items-center justify-between text-xs text-text-secondary">
            <span>Live verification polling</span>
            <span>{polling ? 'Checking...' : lastCheckedAt ? `Last checked ${lastCheckedAt.toLocaleTimeString()}` : 'Waiting first poll'}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded bg-light-gray p-2">Submitted</div>
            <div className="rounded bg-light-gray p-2">Under Review</div>
            <div className="rounded bg-light-gray p-2">Approval Decision</div>
          </div>
        </div>
        <VerificationPendingCard
          referenceId={refData.referenceId}
          estimatedApprovalTime={refData.estimatedApprovalTime}
        />

        <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card">
          <div className="text-sm font-semibold text-navy">Need help?</div>
          <div className="mt-1 text-xs text-text-secondary">
            You can update your profile details while your documents are under review.
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => navigate('/profile')}>
              Go to Profile
            </Button>
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}

