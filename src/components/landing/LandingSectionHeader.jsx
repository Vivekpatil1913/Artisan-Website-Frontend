/** Stronger body copy on light sections */
const bodyMuted = 'text-[#453d35]'

export function LandingSectionHeader({ eyebrow, title, subtitle, align = 'center', dark = false }) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : 'text-left'
  return (
    <div className={`max-w-4xl ${alignClass}`}>
      {eyebrow ? (
        <p
          className={`mb-4 text-sm font-bold uppercase tracking-[0.18em] sm:text-[0.9375rem] ${
            dark ? 'text-gold-light' : 'text-gold'
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={`font-heading text-[2rem] font-bold leading-[1.12] sm:text-4xl md:text-5xl lg:text-[2.75rem] lg:leading-[1.1] ${
          dark ? 'text-white' : 'text-navy'
        }`}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className={`mt-5 text-lg font-medium leading-relaxed sm:text-xl md:leading-relaxed ${
            dark ? 'text-gold-light/95' : bodyMuted
          }`}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  )
}
