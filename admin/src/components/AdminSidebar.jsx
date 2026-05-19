import { NavLink } from 'react-router-dom'
import { useAdminAuth } from '../context/useAdminAuth'
import { Shield, LayoutDashboard, Users, Package, ShoppingBag, MessageCircle, Wallet, Landmark, Headset, Settings, X } from 'lucide-react'

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', roles: ['SUPER', 'OPS', 'FINANCE', 'SUPPORT'] },
  { to: '/admin/sellers', label: 'Sellers', roles: ['SUPER', 'OPS'] },
  { to: '/admin/products', label: 'Products', roles: ['SUPER', 'OPS'] },
  { to: '/admin/orders', label: 'Orders', roles: ['SUPER', 'OPS'] },
  { to: '/admin/enquiry', label: 'Enquiry', roles: ['SUPER', 'OPS', 'SUPPORT'] },
  { to: '/admin/earnings', label: 'Earnings', roles: ['SUPER', 'FINANCE'] },
  { to: '/admin/payouts', label: 'Payouts', roles: ['SUPER', 'FINANCE'] },
  { to: '/admin/support', label: 'Support', roles: ['SUPER', 'SUPPORT', 'OPS'] },
  { to: '/admin/settings', label: 'Settings', roles: ['SUPER'] },
]

const icons = {
  Dashboard: LayoutDashboard,
  Sellers: Users,
  Products: Package,
  Orders: ShoppingBag,
  Enquiry: MessageCircle,
  Earnings: Wallet,
  Payouts: Landmark,
  Support: Headset,
  Settings: Settings,
}

export function AdminSidebar({ open = false, onClose }) {
  const { adminUser } = useAdminAuth()
  const visibleLinks = links.filter((link) => link.roles.includes(adminUser?.role))

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={onClose}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] shrink-0 flex-col justify-start overflow-y-auto bg-admin-primary text-white shadow-2xl transition-transform md:sticky md:top-0 md:z-10 md:min-h-[100dvh] md:self-stretch ${
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="shrink-0">
          <div className="flex items-center justify-between px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/10">
                <Shield className="h-5 w-5 text-admin-gold" />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-base font-semibold leading-5">Artisan</p>
                <p className="text-xs text-white/70">Operations Console</p>
              </div>
            </div>
            <button
              type="button"
              className="rounded-xl p-2 text-white/80 hover:bg-white/10 hover:text-white md:hidden"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="shrink-0 px-4 pb-4">
          <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <p className="text-xs text-white/70">Signed in as</p>
            <p className="mt-1 truncate text-sm font-semibold">{adminUser?.name || 'Admin'}</p>
          </div>
        </div>

        <nav className="shrink-0 px-3 pb-5">
          <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">Modules</p>
          <div className="space-y-1">
            {visibleLinks.map((link) => {
              const Icon = icons[link.label] || LayoutDashboard
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    [
                      'group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition',
                      isActive ? 'bg-white/10 text-white' : 'text-white/80 hover:bg-white/7 hover:text-white',
                    ].join(' ')
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full ${
                          isActive ? 'bg-admin-gold shadow-[0_0_18px_rgba(209,139,31,0.65)]' : 'bg-transparent'
                        }`}
                      />
                      <Icon className={`h-4 w-4 ${isActive ? 'text-admin-gold' : 'text-white/70 group-hover:text-white'}`} />
                      <span className="truncate">{link.label}</span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </div>
        </nav>
      </aside>
    </>
  )
}

