import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import { LandingSectionHeader } from './LandingSectionHeader'
import { FAQ_ITEMS } from '../../features/landing/landingData'

export function LandingFAQ() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section id="faq" className="bg-light-gray/40 py-20 md:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <LandingSectionHeader
          eyebrow="FAQ"
          title="Frequently asked questions"
          subtitle="Everything you need to know before opening your artisan shop."
        />
        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, index) => {
            const open = openIndex === index
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-border-gray bg-white shadow-card"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-base font-bold leading-snug text-navy sm:text-lg">{item.q}</span>
                  <ChevronDown
                    size={22}
                    className={clsx('shrink-0 text-gold transition-transform', open && 'rotate-180')}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="border-t border-border-gray px-6 pb-5 pt-3 text-base font-medium leading-relaxed text-[#453d35] sm:text-lg">
                        {item.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
