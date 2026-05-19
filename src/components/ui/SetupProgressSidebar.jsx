import { CheckCircle2, Circle, Dot, Loader2, Lock } from 'lucide-react'
import { motion } from 'framer-motion'

const stepLabels = [
  'Step 1',
  'Step 2',
  'Step 3',
  'Step 4',
  'Step 5',
]

export function SetupProgressSidebar({
  currentStep = 1,
  status = 'incomplete',
}) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-card">
      <div className="mb-4">
        <h2 className="font-heading text-lg text-navy">Account Setup</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Premium artisan onboarding
        </p>
      </div>

      <div className="space-y-3">
        {stepLabels.map((label, idx) => {
          const step = idx + 1
          const isDone = step < currentStep
          const isActive = step === currentStep
          return (
            <motion.div
              key={label}
              initial={false}
              animate={{}}
              className={`flex items-center gap-3 rounded-xl p-2 ${
                isActive
                  ? 'bg-light-gray'
                  : 'bg-transparent hover:bg-light-gray/60'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="text-success" size={18} />
              ) : isActive ? (
                <Circle className="text-gold" size={18} />
              ) : (
                <Dot className="text-gold-light" size={18} />
              )}
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-text-dark">
                  {label}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {status !== 'approved' && (
        <div className="mt-5 rounded-xl border border-border-gray bg-light-gray p-3">
          <div className="flex items-center gap-2 text-sm font-medium text-text-dark">
            <Lock size={16} />
            Locked modules
          </div>
          <p className="mt-1 text-xs text-text-secondary">
            Available after verification approval.
          </p>
        </div>
      )}
    </div>
  )
}

