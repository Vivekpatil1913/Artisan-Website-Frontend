import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { LandingSectionHeader } from './LandingSectionHeader'
import { TESTIMONIALS } from '../../features/landing/landingData'

export function LandingTestimonials() {
  const [index, setIndex] = useState(0)
  const current = TESTIMONIALS[index]

  const prev = () => setIndex((i) => (i === 0 ? TESTIMONIALS.length - 1 : i - 1))
  const next = () => setIndex((i) => (i === TESTIMONIALS.length - 1 ? 0 : i + 1))

  return (
    <section id="testimonials" className="py-20 md:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
        <LandingSectionHeader
          eyebrow="Success stories"
          title="Trusted by artisans across India"
          subtitle="Real sellers. Real growth. Professional marketplace experience."
        />

        <div className="relative mt-12">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={current.name}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="mx-auto max-w-3xl rounded-3xl border border-border-gray bg-white p-8 shadow-card md:p-10"
            >
              <Quote className="text-gold/40" size={40} strokeWidth={1.25} />
              <div className="mt-2 flex gap-0.5 text-gold">
                {Array.from({ length: current.rating }).map((_, j) => (
                  <span key={j} className="text-lg">
                    ★
                  </span>
                ))}
              </div>
              <p className="mt-6 text-xl font-medium leading-relaxed text-[#453d35] md:text-2xl md:leading-relaxed">
                &ldquo;{current.quote}&rdquo;
              </p>
              <footer className="mt-8 flex items-center gap-4 border-t border-border-gray pt-6">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy font-heading text-lg font-bold text-gold">
                  {current.name.charAt(0)}
                </span>
                <div>
                  <p className="text-xl font-bold text-navy">{current.name}</p>
                  <p className="text-base font-medium text-navy/70">{current.role}</p>
                </div>
              </footer>
            </motion.blockquote>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prev}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-gray bg-white text-navy shadow-sm transition hover:border-gold hover:bg-light-gray"
              aria-label="Previous testimonial"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((t, i) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === index ? 'w-8 bg-gold' : 'w-2.5 bg-border-gray hover:bg-gold/50'
                  }`}
                  aria-label={`View testimonial ${i + 1}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-gray bg-white text-navy shadow-sm transition hover:border-gold hover:bg-light-gray"
              aria-label="Next testimonial"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="mt-10 hidden gap-6 md:grid md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-border-gray bg-white/80 p-5 shadow-card"
              >
                <p className="line-clamp-3 text-base font-medium leading-relaxed text-[#453d35]">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <p className="mt-3 text-base font-bold text-navy">{item.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
