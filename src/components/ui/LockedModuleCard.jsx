import { Lock } from 'lucide-react'
import { motion } from 'framer-motion'

export function LockedModuleCard({ title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border-gray bg-white p-4 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-navy">{title}</div>
          {subtitle ? (
            <div className="mt-1 line-clamp-2 text-xs text-text-secondary">
              {subtitle}
            </div>
          ) : null}
        </div>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-light-gray"
          title="Available after verification approval"
          aria-label="Locked module"
        >
          <Lock size={18} className="text-gold" />
        </div>
      </div>
      <div className="mt-3 text-xs text-text-muted">
        Locked until your seller profile is approved.
      </div>
    </motion.div>
  )
}

