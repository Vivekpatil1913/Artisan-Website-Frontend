import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import clsx from 'clsx'
import { Button } from '../ui/Button'
import {
  ADMIN_LOGIN_PATH,
  LANDING_PATH,
  NAV_LINKS,
  SELLER_LOGIN_PATH,
} from '../../features/landing/landingData'

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState('home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.id)
    const observers = ids.map((id) => {
      const el = document.getElementById(id)
      if (!el) return null
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(id)
        },
        { rootMargin: '-38% 0px -48% 0px', threshold: 0 },
      )
      obs.observe(el)
      return obs
    })
    return () => observers.forEach((o) => o?.disconnect())
  }, [])

  const desktopLink = (id) =>
    clsx(
      'rounded-xl px-4 py-2.5 text-[0.9375rem] font-semibold tracking-tight transition-all duration-200 xl:px-5 xl:text-base',
      activeId === id
        ? 'bg-navy text-white shadow-[0_4px_14px_rgba(45,50,90,0.35)] ring-1 ring-navy/20'
        : 'text-navy/80 hover:bg-white/85 hover:text-navy hover:shadow-sm',
    )

  return (
    <header
      className={clsx(
        'sticky top-0 inset-x-0 z-50 w-full max-w-none border-b transition-[box-shadow,background-color,border-color] duration-300',
        scrolled
          ? 'border-navy/10 bg-white/82 shadow-[0_12px_40px_rgba(36,41,74,0.12)] backdrop-blur-2xl backdrop-saturate-150'
          : 'border-white/30 bg-white/55 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset] backdrop-blur-2xl backdrop-saturate-150',
      )}
    >
      <div className="w-full min-w-0 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
        <div className="flex min-h-[4.25rem] w-full items-center gap-4 py-2 lg:grid lg:min-h-[5rem] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-8 lg:py-0">
          <div className="flex min-w-0 shrink-0 items-center justify-start">
            <Link
              to={LANDING_PATH}
              className="group flex items-center gap-3 font-heading text-xl font-bold tracking-tight text-navy sm:text-2xl"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-navy-dark text-sm font-bold text-gold shadow-[0_6px_20px_rgba(45,50,90,0.35)] ring-2 ring-white/30 transition group-hover:ring-gold/40 sm:h-12 sm:w-12 sm:text-base">
                AH
              </span>
              <span className="truncate">ArtisanHub</span>
            </Link>
          </div>

          <nav className="hidden items-center justify-center gap-1.5 lg:flex xl:gap-2">
            {NAV_LINKS.map((item) => (
              <a key={item.id} href={item.href} className={desktopLink(item.id)}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-3 lg:flex-initial lg:justify-end">
            <div className="hidden items-center gap-3 md:flex">
              <Link to={SELLER_LOGIN_PATH}>
                <Button
                  variant="ghost"
                  className="h-11 whitespace-nowrap rounded-xl border-2 border-navy/12 bg-white/90 px-6 text-base font-semibold text-navy shadow-sm transition duration-200 hover:border-gold/50 hover:bg-white hover:shadow-md"
                >
                  Login as Seller
                </Button>
              </Link>
              <Link to={ADMIN_LOGIN_PATH}>
                <Button
                  variant="ghost"
                  className="h-11 whitespace-nowrap rounded-xl border-2 border-transparent bg-navy px-6 text-base font-semibold text-white shadow-md transition duration-200 hover:bg-navy-dark hover:shadow-lg"
                >
                  Login as Admin
                </Button>
              </Link>
            </div>

            <button
              type="button"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-navy/10 bg-white/90 text-navy shadow-sm transition hover:bg-white md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} strokeWidth={2} /> : <Menu size={22} strokeWidth={2} />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-navy/10 bg-white/95 px-4 py-5 shadow-inner backdrop-blur-2xl md:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  'rounded-xl px-4 py-3.5 text-base font-semibold transition',
                  activeId === item.id
                    ? 'bg-navy text-white shadow-md'
                    : 'text-navy/85 hover:bg-navy/5',
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 grid gap-3 border-t border-navy/10 pt-5">
            <Link to={SELLER_LOGIN_PATH} onClick={() => setMobileOpen(false)}>
              <Button
                variant="ghost"
                className="h-12 w-full rounded-xl border-2 border-navy/12 text-base font-semibold"
              >
                Login as Seller
              </Button>
            </Link>
            <Link to={ADMIN_LOGIN_PATH} onClick={() => setMobileOpen(false)}>
              <Button variant="secondary" className="h-12 w-full rounded-xl border-2 border-navy/12 bg-white text-base font-semibold">
                Login as Admin
              </Button>
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
