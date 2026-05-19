import { Lock, Menu, X } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useSidebar } from '../context/SidebarContext'

const navItems = [
  { to: '/dashboard', key: 'dashboard', requiresApproval: false },
  { to: '/onboarding', key: 'onboarding', requiresApproval: false },
  { to: '/verification-pending', key: 'verificationPending', requiresApproval: false },
  { to: '/products', key: 'products', requiresApproval: true },
  { to: '/orders', key: 'orders', requiresApproval: true },
  { to: '/earnings', key: 'earnings', requiresApproval: true },
  { to: '/enquiries', key: 'enquiries', requiresApproval: true },
  { to: '/support', key: 'support', requiresApproval: true },
  { to: '/profile', key: 'profile', requiresApproval: false },
]

export function AuthenticatedLayout() {
  const { collapsed, mobileOpen, setMobileOpen, toggleCollapsed } = useSidebar()
  const { language, setLanguage, t } = useLanguage()
  const { logout, sellerStatus } = useAuth()

  const isApproved = sellerStatus === 'approved'

  return (
    <div className="min-h-screen bg-cream">
      <aside
        className={`fixed left-0 top-0 z-40 h-full bg-navy text-white transition-all ${
          collapsed ? 'w-16' : 'w-60'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 font-semibold">
          {!collapsed ? t('appName') : 'AH'}
          <button onClick={toggleCollapsed} className="hidden md:block">
            {collapsed ? '>' : '<'}
          </button>
          <button className="md:hidden" onClick={() => setMobileOpen(false)}>
            <X size={18} />
          </button>
        </div>
        <nav className="space-y-1 p-2">
          {navItems
            .filter((item) => {
              if (isApproved) {
                return !['/onboarding', '/verification-pending'].includes(item.to)
              }
              return true
            })
            .map((item) => {
              const disabled = item.requiresApproval && !isApproved
              const label = t(item.key)
              if (disabled) {
                return (
                  <div
                    key={item.to}
                    title="Available after verification approval"
                    className="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gold-light/70 hover:bg-navy-dark"
                    aria-disabled="true"
                    role="link"
                  >
                    <Lock size={16} className="text-gold" />
                    {label}
                  </div>
                )
              }

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 text-sm ${
                      isActive
                        ? 'bg-gold text-white'
                        : 'text-gold-light hover:bg-navy-dark'
                    }`
                  }
                >
                  {label}
                </NavLink>
              )
            })}
        </nav>
      </aside>

      <div className={`transition-all ${collapsed ? 'md:ml-16' : 'md:ml-60'}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-gray bg-white px-4">
          <button className="md:hidden" onClick={() => setMobileOpen(true)}>
            <Menu />
          </button>
          <div className="flex items-center gap-2">
            <select
              id="language-switcher"
              name="languageSwitcher"
              className="rounded border border-border-gray px-2 py-1"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="mr">MR</option>
            </select>
            <button
              onClick={logout}
              className="rounded border border-border-gray px-3 py-1"
            >
              {t('logout')}
            </button>
          </div>
        </header>
        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
