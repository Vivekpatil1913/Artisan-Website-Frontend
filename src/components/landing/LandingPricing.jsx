import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import clsx from 'clsx'
import { Button } from '../ui/Button'
import { LandingSectionHeader } from './LandingSectionHeader'
import { PRICING_PLANS } from '../../features/landing/landingData'

export function LandingPricing() {
  return (
    <section id="pricing" className="bg-gradient-to-b from-white to-cream py-20 md:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
        <LandingSectionHeader
          eyebrow="Pricing"
          title="Simple, transparent seller plans"
          subtitle="Start free and scale as your handmade business grows. No hidden setup fees."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {PRICING_PLANS.map((plan, i) => (
            <motion.article
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className={clsx(
                'relative flex flex-col rounded-3xl border p-8 transition duration-300 hover:-translate-y-1',
                plan.highlighted
                  ? 'border-gold bg-navy text-white shadow-[0_20px_50px_rgba(36,41,74,0.2)]'
                  : 'border-border-gray bg-white/80 shadow-card backdrop-blur-sm hover:border-gold/30 hover:shadow-lg',
              )}
            >
              {plan.highlighted ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-4 py-1 text-xs font-bold text-navy">
                  Most Popular
                </span>
              ) : null}

              <h3
                className={clsx(
                  'text-xl font-bold',
                  plan.highlighted ? 'text-gold-light' : 'text-navy',
                )}
              >
                {plan.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-heading text-4xl font-bold md:text-5xl">{plan.price}</span>
                <span
                  className={clsx(
                    'text-base font-medium',
                    plan.highlighted ? 'text-gold-light/90' : 'text-navy/60',
                  )}
                >
                  {plan.period}
                </span>
              </div>
              <p
                className={clsx(
                  'mt-4 text-base font-medium leading-relaxed',
                  plan.highlighted ? 'text-gold-light/95' : 'text-[#453d35]',
                )}
              >
                {plan.description}
              </p>

              <ul className="mt-6 flex-1 space-y-3.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-base">
                    <Check
                      size={18}
                      className={clsx(
                        'mt-0.5 shrink-0',
                        plan.highlighted ? 'text-gold' : 'text-success',
                      )}
                    />
                    <span className={plan.highlighted ? 'text-white/95' : 'font-medium text-[#453d35]'}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              {plan.ctaPath.startsWith('/') ? (
                <Link to={plan.ctaPath} className="mt-8 block">
                  <Button
                    variant={plan.highlighted ? 'secondary' : 'ghost'}
                    className={clsx(
                      'h-12 w-full rounded-xl text-base font-semibold',
                      !plan.highlighted && 'border-2 border-navy/10 bg-white',
                    )}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              ) : (
                <a href={plan.ctaPath} className="mt-8 block">
                  <Button
                    variant="ghost"
                    className="h-12 w-full rounded-xl border-2 border-navy/10 bg-white text-base font-semibold"
                  >
                    {plan.cta}
                  </Button>
                </a>
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
