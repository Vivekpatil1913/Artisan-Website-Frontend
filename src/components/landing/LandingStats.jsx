import { motion } from 'framer-motion'
import { formatStat, useInViewCounter } from '../../hooks/useInViewCounter'
import { LandingSectionHeader } from './LandingSectionHeader'
import { STATS } from '../../features/landing/landingData'

function StatCard({ value, suffix, label }) {
  const { ref, count } = useInViewCounter(value)
  return (
    <div
      ref={ref}
      className="rounded-2xl border border-white/10 bg-white/5 p-7 text-center backdrop-blur-sm transition hover:border-gold/40 hover:bg-white/10"
    >
      <p className="font-heading text-4xl font-bold text-gold md:text-5xl lg:text-6xl">
        {formatStat(count, suffix)}
      </p>
      <p className="mt-3 text-base font-semibold text-gold-light/95">{label}</p>
    </div>
  )
}

export function LandingStats() {
  return (
    <section id="stats" className="bg-navy py-20 md:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
        <LandingSectionHeader
          eyebrow="Trust & scale"
          title="A marketplace sellers trust"
          subtitle="Real growth metrics from a platform built for handmade commerce across India."
          dark
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <StatCard {...stat} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
