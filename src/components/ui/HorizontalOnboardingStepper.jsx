import { Check } from 'lucide-react'
import { motion } from 'framer-motion'

const steps = [
  { id: 1, title: 'Seller Type' },
  { id: 2, title: 'Verification' },
  { id: 3, title: 'Shop Setup' },
  { id: 4, title: 'KYC & Bank' },
  { id: 5, title: 'Review' },
]

export function HorizontalOnboardingStepper({ currentStep = 1 }) {
  return (
    <div className="overflow-x-auto pb-2 scrollbar-thin">
      <div className="mx-auto flex min-w-[700px] items-start gap-2">
        {steps.map((step, idx) => {
          const completed = step.id < currentStep
          const active = step.id === currentStep
          const upcoming = step.id > currentStep
          const connectorFilled = idx < currentStep - 1

          return (
            <div key={step.id} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-2">
                <motion.div
                  animate={active ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                  transition={{
                    duration: 1.2,
                    repeat: active ? Infinity : 0,
                    repeatType: 'loop',
                  }}
                  className={[
                    'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold',
                    completed ? 'border-success bg-success text-white' : '',
                    active ? 'border-gold bg-gold/10 text-gold' : '',
                    upcoming ? 'border-border-gray bg-white text-text-muted' : '',
                  ].join(' ')}
                >
                  {completed ? <Check size={16} /> : step.id}
                </motion.div>
                <span className="text-xs font-medium text-text-secondary">{step.title}</span>
              </div>

              {idx < steps.length - 1 ? (
                <div className="relative mx-2 h-[2px] flex-1 bg-border-gray/70">
                  <motion.div
                    initial={false}
                    animate={{ width: connectorFilled ? '100%' : '0%' }}
                    transition={{ duration: 0.35 }}
                    className="absolute left-0 top-0 h-full bg-success"
                  />
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

