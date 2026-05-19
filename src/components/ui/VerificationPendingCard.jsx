import { CheckCircle2, Clock3, ShieldCheck } from 'lucide-react'
import { motion } from 'framer-motion'

export function VerificationPendingCard({
  referenceId,
  estimatedApprovalTime,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-white p-6 shadow-card"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold/10">
          <Clock3 size={22} className="text-gold" />
        </div>
        <div className="min-w-0">
          <h2 className="font-heading text-xl text-navy">
            Application submitted
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Our admin team will verify your documents. Your seller dashboard will
            unlock automatically after approval.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-border-gray bg-light-gray/40 p-4">
          <div className="text-xs font-semibold text-text-secondary">
            Reference ID
          </div>
          <div className="mt-1 text-sm font-semibold text-text-dark">
            {referenceId || '-'}
          </div>
        </div>
        <div className="rounded-xl border border-border-gray bg-light-gray/40 p-4">
          <div className="text-xs font-semibold text-text-secondary">
            Estimated approval time
          </div>
          <div className="mt-1 text-sm font-semibold text-text-dark">
            {estimatedApprovalTime || '3-5 business days'}
          </div>
        </div>
        <div className="rounded-xl border border-border-gray bg-light-gray/40 p-4">
          <div className="text-xs font-semibold text-text-secondary">
            Next steps
          </div>
          <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-success">
            <ShieldCheck size={16} /> Admin verification
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-border-gray bg-cream p-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="text-success" size={18} />
          <div className="text-sm font-semibold text-text-dark">
            Locked dashboard notice
          </div>
        </div>
        <p className="mt-2 text-xs text-text-secondary">
          Products, orders, earnings, enquiries and support are disabled until your
          seller status becomes <span className="font-semibold">approved</span>.
        </p>
      </div>
    </motion.div>
  )
}

