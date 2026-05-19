import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AlertTriangle } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { onboardingService } from '../../services/onboarding.service'

export default function RejectedStatusPage() {
  const navigate = useNavigate()
  const { user, refreshUser } = useAuth()

  return (
    <div className="mx-auto max-w-[900px] space-y-4 rounded-[24px] bg-white p-6 shadow-card">
      <div className="flex items-start gap-3 rounded-2xl border border-error/30 bg-error/5 p-4">
        <AlertTriangle className="mt-0.5 text-error" size={20} />
        <div>
          <h2 className="font-heading text-2xl text-navy">Verification Rejected</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Your seller profile review was rejected. Update your details and re-apply.
          </p>
          <p className="mt-2 text-xs font-medium text-error">
            Reason: {user?.rejectionReason || 'Document mismatch detected'}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-border-gray bg-light-gray/30 p-4 text-sm text-text-secondary">
        Re-apply will reset your onboarding status and take you back to setup.
      </div>
      <div className="rounded-2xl border border-border-gray p-4">
        <p className="text-sm font-semibold text-navy">Status timeline</p>
        <div className="mt-2 space-y-2 text-xs text-text-secondary">
          <div className="rounded bg-light-gray px-2 py-1">1. Application submitted</div>
          <div className="rounded bg-light-gray px-2 py-1">2. Admin review completed</div>
          <div className="rounded bg-error/10 px-2 py-1 text-error">3. Rejected - action required</div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => navigate('/support')}>
          Contact support
        </Button>
        <Button
          onClick={async () => {
            await onboardingService.requestReapply()
            await refreshUser()
            toast.success('Re-apply started')
            navigate('/onboarding')
          }}
        >
          Re-apply
        </Button>
      </div>
    </div>
  )
}

