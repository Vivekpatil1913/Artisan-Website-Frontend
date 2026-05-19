import { Clock3, ShieldCheck } from 'lucide-react'

export function ApprovalBanner({ sellerStatus, referenceId }) {
  const isPending = sellerStatus !== 'approved'

  return (
    <div className="rounded-xl border border-border-gray bg-white p-4 shadow-card">
      <div className="flex items-start gap-3">
        {isPending ? (
          <Clock3 className="mt-1 text-gold" size={18} />
        ) : (
          <ShieldCheck className="mt-1 text-success" size={18} />
        )}
        <div className="min-w-0">
          <div className="text-sm font-semibold text-navy">
            {isPending ? 'Verification pending' : 'You are approved'}
          </div>
          <div className="mt-1 text-xs text-text-secondary">
            {isPending
              ? 'Complete your setup to submit for verification. Seller modules unlock after admin approval.'
              : 'Seller account verified. Modules are available.'}
          </div>
          {isPending && referenceId ? (
            <div className="mt-2 text-xs font-medium text-text-secondary">
              Reference ID: <span className="text-text-dark">{referenceId}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

