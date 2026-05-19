import { motion } from 'framer-motion'
import { TRUST_BADGES } from '../../features/landing/landingData'

export function LandingTrustBar() {
  return (
    <section className="border-b border-border-gray bg-white py-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-4 px-4 sm:px-6 lg:px-8">
        {TRUST_BADGES.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center gap-2 text-sm font-medium text-navy"
          >
            <item.icon size={18} className="shrink-0 text-gold" />
            <span>{item.label}</span>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
