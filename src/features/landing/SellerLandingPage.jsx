import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Sparkles, TrendingUp } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { LandingNavbar } from '../../components/landing/LandingNavbar'
import { LandingHero } from '../../components/landing/LandingHero'
import { LandingSectionHeader } from '../../components/landing/LandingSectionHeader'
import { LandingStats } from '../../components/landing/LandingStats'
import { LandingFAQ } from '../../components/landing/LandingFAQ'
import { LandingFooter } from '../../components/landing/LandingFooter'
import { LandingTestimonials } from '../../components/landing/LandingTestimonials'
import { LandingPricing } from '../../components/landing/LandingPricing'
import {
  ADMIN_LOGIN_PATH,
  BENEFITS,
  FEATURE_CARDS,
  SECTION_COPY,
  SELLER_LOGIN_PATH,
  SELLER_REGISTER_PATH,
  STEPS,
} from './landingData'

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-48px' },
  transition: { duration: 0.45 },
}

export default function SellerLandingPage() {
  return (
    <div className="landing-surface min-h-screen w-full antialiased">
      <div className="landing-content w-full min-w-0">
        <LandingNavbar />
        <LandingHero />

        <section id="features" className="relative py-20 md:py-24">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(209,139,31,0.06),transparent)]"
          />
          <div className="relative mx-auto w-full max-w-[1600px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
            <LandingSectionHeader
              eyebrow={SECTION_COPY.features.eyebrow}
              title={SECTION_COPY.features.title}
              subtitle={SECTION_COPY.features.subtitle}
            />
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURE_CARDS.map((item, i) => (
                <motion.article
                  key={item.title}
                  {...fadeUp}
                  transition={{ delay: i * 0.04 }}
                  className="group rounded-2xl border border-white/60 bg-white/70 p-6 shadow-card backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:border-gold/40 hover:bg-white hover:shadow-lg"
                >
                  <div className="mb-4 inline-flex rounded-xl bg-gradient-to-br from-navy/10 to-gold/15 p-3 text-navy ring-1 ring-white/80 transition duration-300 group-hover:from-navy group-hover:to-navy-dark group-hover:text-gold">
                    <item.icon size={22} strokeWidth={1.75} />
                  </div>
                  <h3 className="text-lg font-bold text-navy">{item.title}</h3>
                  <p className="mt-3 text-base font-medium leading-relaxed text-[#453d35]">
                    {item.description}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-y border-white/30 bg-white/35 py-20 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-sm md:py-24">
          <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
            <LandingSectionHeader
              eyebrow="How it works"
              title="Start selling in four simple steps"
              subtitle="A connected journey from registration to growth — designed for handmade sellers."
            />
            <div className="relative mt-14">
              <div
                aria-hidden
                className="absolute left-[12.5%] right-[12.5%] top-10 hidden h-0.5 bg-gradient-to-r from-gold/20 via-gold to-gold/20 lg:block"
              />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {STEPS.map((item, i) => (
                  <motion.div
                    key={item.step}
                    {...fadeUp}
                    transition={{ delay: i * 0.08 }}
                    className="relative rounded-2xl border border-white/50 bg-white/50 p-6 shadow-card backdrop-blur-sm"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-navy font-heading text-sm font-bold text-gold shadow-sm">
                      {item.step}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
                    <p className="mt-3 text-base font-medium leading-relaxed text-[#453d35]">{item.text}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="benefits" className="py-20 md:py-24">
          <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <motion.div {...fadeUp}>
                <LandingSectionHeader
                  eyebrow={SECTION_COPY.benefits.eyebrow}
                  title={SECTION_COPY.benefits.title}
                  subtitle={SECTION_COPY.benefits.subtitle}
                  align="left"
                />
                <ul className="mt-8 space-y-5">
                  {BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex gap-3 text-base font-medium leading-relaxed text-[#453d35] md:text-lg">
                      <CheckCircle2 className="mt-0.5 shrink-0 text-success" size={22} strokeWidth={2} />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
                <Link to={SELLER_REGISTER_PATH} className="mt-10 inline-block">
                  <Button variant="secondary" className="h-12 rounded-xl px-8 text-base font-semibold">
                    Start Selling Free
                  </Button>
                </Link>
              </motion.div>
              <motion.div
                {...fadeUp}
                className="rounded-3xl border border-white/80 bg-white/90 p-8 shadow-card backdrop-blur-sm"
              >
                <div className="flex items-center gap-3 rounded-2xl bg-light-gray/60 p-5">
                  <Sparkles className="text-gold" size={24} />
                  <div>
                    <p className="text-base font-bold text-navy">Artisan-focused marketplace</p>
                    <p className="mt-1 text-sm font-medium leading-snug text-[#453d35] sm:text-base">
                      Buyers who value craft & authenticity
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-navy p-5 text-white">
                  <TrendingUp className="text-gold" size={24} />
                  <div>
                    <p className="text-base font-bold">Nationwide customer reach</p>
                    <p className="mt-1 text-sm font-medium text-gold-light sm:text-base">
                      Sell beyond your city with confidence
                    </p>
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {['Register', 'Upload', 'Grow'].map((label) => (
                    <div
                      key={label}
                      className="rounded-xl border border-border-gray bg-cream py-4 text-center text-sm font-bold text-navy"
                    >
                      {label}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <LandingPricing />
        <LandingStats />
        <LandingTestimonials />
        <LandingFAQ />

        <section className="border-t border-white/20 bg-gradient-to-br from-navy via-navy-dark to-navy py-16 md:py-20">
          <motion.div
            {...fadeUp}
            className="mx-auto w-full max-w-3xl px-4 text-center sm:px-6 md:px-8"
          >
            <h2 className="font-heading text-[clamp(1.875rem,4vw,2.75rem)] font-bold leading-tight text-white">
              Ready to grow your handmade brand?
            </h2>
            <p className="mt-5 text-lg font-medium text-gold-light/95 sm:text-xl">
              Join hundreds of artisans already selling on ArtisanHub.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link to={SELLER_REGISTER_PATH}>
                <Button variant="secondary" className="h-14 w-full rounded-xl px-10 text-base font-semibold sm:w-auto sm:min-w-[180px]">
                  Start Selling
                </Button>
              </Link>
              <Link to={SELLER_LOGIN_PATH}>
                <Button
                  variant="ghost"
                  className="h-14 w-full rounded-xl border-2 border-white/35 bg-white/10 px-10 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto sm:min-w-[180px]"
                >
                  Seller Login
                </Button>
              </Link>
            </div>
            <Link
              to={ADMIN_LOGIN_PATH}
              className="mt-4 inline-block text-sm text-gold-light underline-offset-4 hover:text-white hover:underline"
            >
              Admin Login
            </Link>
          </motion.div>
        </section>

        <LandingFooter />
      </div>
    </div>
  )
}
