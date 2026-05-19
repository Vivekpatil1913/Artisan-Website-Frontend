import { motion } from 'framer-motion'

export function AccountSetupLayout({ children, sidebar }) {
  return (
    <div className="min-h-[calc(100svh-2rem)] bg-cream px-2 py-6 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="lg:sticky lg:top-20">{sidebar}</aside>
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl bg-white p-5 shadow-card"
          >
            {children}
          </motion.section>
        </div>
      </div>
    </div>
  )
}

