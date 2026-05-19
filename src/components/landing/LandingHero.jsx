import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { Button } from '../ui/Button'
import {
  HERO_BADGES,
  SELLER_LOGIN_PATH,
  SELLER_REGISTER_PATH,
} from '../../features/landing/landingData'

const gutter =
  'px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20'

export function LandingHero() {
  return (
    <section
      id="home"
      className="relative isolate w-full overflow-hidden pt-8 pb-20 sm:pt-10 sm:pb-24 lg:pb-28 lg:pt-12"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_20%,rgba(209,139,31,0.12),transparent_58%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-gold-light/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-navy/[0.07] blur-3xl"
      />

      <div className={`relative z-10 mx-auto w-full max-w-[1600px] ${gutter}`}>
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/60 px-5 py-2 text-sm font-bold uppercase tracking-wider text-navy shadow-sm backdrop-blur-md sm:text-[0.9375rem]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-gold" />
            India&apos;s Handmade Marketplace
          </span>

          <h1 className="mt-7 font-heading text-[clamp(2.35rem,5vw+1rem,4.5rem)] font-bold leading-[1.06] tracking-tight text-navy sm:mt-8">
            Grow Your Handmade Business with ArtisanHub
          </h1>

          <p className="mt-7 max-w-2xl text-xl font-medium leading-relaxed text-[#453d35] sm:text-2xl sm:leading-relaxed">
            Sell handmade products online, manage orders, and reach customers across India with
            ease.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link to={SELLER_REGISTER_PATH}>
              <Button
                variant="secondary"
                className="group h-14 w-full rounded-xl px-10 text-lg font-semibold shadow-lg shadow-navy/15 transition hover:opacity-95 sm:w-auto sm:min-w-[200px]"
              >
                Start Selling
                <ArrowRight
                  size={20}
                  className="ml-2 inline transition group-hover:translate-x-0.5"
                />
              </Button>
            </Link>
            <Link to={SELLER_LOGIN_PATH}>
              <Button
                variant="ghost"
                className="h-14 w-full rounded-xl border-2 border-navy/15 bg-white/70 px-10 text-lg font-semibold text-navy shadow-sm backdrop-blur-md transition hover:border-gold/45 hover:bg-white sm:w-auto sm:min-w-[200px]"
              >
                Seller Login
              </Button>
            </Link>
          </div>

          <p className="mt-10 text-base font-bold tracking-wide text-navy sm:text-lg">
            Trusted by Handmade Sellers Across India
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {HERO_BADGES.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/50 px-4 py-2 text-sm font-semibold text-navy shadow-sm backdrop-blur-md sm:text-[0.9375rem]"
              >
                <Check size={16} className="text-success" strokeWidth={2.5} />
                {badge}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
