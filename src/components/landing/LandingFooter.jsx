import { Link } from 'react-router-dom'
import { Globe, Share2, Users } from 'lucide-react'
import {
  FOOTER_COLUMNS,
  LANDING_PATH,
} from '../../features/landing/landingData'

const social = [
  { label: 'Instagram', icon: Share2, href: 'https://instagram.com' },
  { label: 'Facebook', icon: Users, href: 'https://facebook.com' },
  { label: 'LinkedIn', icon: Globe, href: 'https://linkedin.com' },
]

export function LandingFooter() {
  return (
    <footer id="contact" className="border-t border-navy-dark bg-navy text-gold-light">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-14 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link to={LANDING_PATH} className="flex items-center gap-3 font-heading text-2xl font-bold text-white sm:text-3xl">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold text-base font-bold text-navy">
                AH
              </span>
              ArtisanHub
            </Link>
            <p className="mt-5 max-w-sm text-base font-medium leading-relaxed text-gold-light/95">
              India&apos;s premium handmade marketplace. Empowering artisans with professional
              tools, secure payments, and nationwide reach.
            </p>
            <div className="mt-5 flex gap-3">
              {social.map(({ label, icon: Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-dark text-gold-light transition hover:bg-gold hover:text-navy"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-base font-bold text-white">{col.title}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.isRoute ? (
                      <Link
                        to={link.href}
                        className="text-base font-medium text-gold-light/90 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-base font-medium text-gold-light/90 transition hover:text-white"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-navy-dark pt-8 text-sm font-medium text-gold-light/75 sm:flex-row">
          <p>© {new Date().getFullYear()} ArtisanHub. All rights reserved.</p>
          <p>support@artisanhub.in · +91 98765 43210</p>
        </div>
      </div>
    </footer>
  )
}
