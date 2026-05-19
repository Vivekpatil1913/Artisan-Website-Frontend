import { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { motion } from 'framer-motion'

export function VerificationSuccess({ onContinue }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center justify-center gap-3 py-2"
    >
      <motion.div
        animate={{ rotate: [0, -6, 0] }}
        transition={{ duration: 0.5 }}
        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-success/15"
      >
        <CheckCircle2 className="text-success" size={34} />
      </motion.div>
      <div className="text-sm font-semibold text-text-dark">Verified</div>
      <div className="text-xs text-text-secondary">
        Redirecting to the next step…
      </div>
      {onContinue ? (
        <AutoContinue onContinue={onContinue} />
      ) : null}
    </motion.div>
  )
}

function AutoContinue({ onContinue }) {
  // Delay slightly to make the success feel “real”.
  useEffect(() => {
    const t = setTimeout(() => onContinue(), 900)
    return () => clearTimeout(t)
  }, [onContinue])
  return null
}

