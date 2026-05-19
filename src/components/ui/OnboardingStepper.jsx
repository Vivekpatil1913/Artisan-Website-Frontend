import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'

export function OnboardingStepper({ step = 1 }) {
  const steps = [
    { n: 1, label: 'Craft' },
    { n: 2, label: 'Verification' },
    { n: 3, label: 'Shop' },
    { n: 4, label: 'KYC & Bank' },
    { n: 5, label: 'Review' },
  ]

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
      {steps.map((s) => {
        const isActive = s.n === step
        const isDone = s.n < step
        return (
          <div key={s.n} className="flex items-center gap-3">
            <motion.div
              initial={false}
              animate={{
                scale: isActive ? 1.05 : 1,
              }}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                isActive
                  ? 'border-gold bg-gold/10 text-gold'
                  : isDone
                    ? 'border-success bg-success/10 text-success'
                    : 'border-border-gray bg-white text-text-secondary'
              }`}
            >
              {isDone ? <CheckCircle2 size={18} /> : <span className="font-semibold">{s.n}</span>}
            </motion.div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-text-dark">
                Step {s.n}
              </div>
              <div className="truncate text-xs text-text-secondary">{s.label}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

