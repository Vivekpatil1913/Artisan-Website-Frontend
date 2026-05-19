import { useEffect, useRef, useState } from 'react'
import { useAdminAuth } from '../context/useAdminAuth'
import { Bell, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { AdminButton } from '../ui/AdminButton'

const SAMPLE_NOTIFICATIONS = [
  {
    id: '1',
    type: 'seller',
    title: 'New seller registration',
    description: 'A new artisan has submitted verification documents.',
    time: 'Just now',
    read: false,
  },
  {
    id: '2',
    type: 'order',
    title: 'New order received',
    description: 'Order #1248 placed for 3 handcrafted items.',
    time: '5 min ago',
    read: false,
  },
  {
    id: '3',
    type: 'moderation',
    title: 'Product moderation pending',
    description: '5 products are awaiting review in the queue.',
    time: '20 min ago',
    read: false,
  },
  {
    id: '4',
    type: 'support',
    title: 'Support ticket opened',
    description: 'Seller requested help with payout delay.',
    time: '1 hr ago',
    read: true,
  },
  {
    id: '5',
    type: 'payout',
    title: 'Payout request submitted',
    description: 'Monthly payout batch is ready for review.',
    time: '2 hr ago',
    read: true,
  },
]

function NotificationItem({ notification }) {
  return (
    <div
      className={`rounded-xl p-3 text-sm transition-colors ${
        notification.read ? 'bg-white' : 'bg-admin-bg/60'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium text-admin-text">{notification.title}</p>
        {!notification.read ? (
          <span className="h-2 w-2 shrink-0 rounded-full bg-admin-gold" />
        ) : null}
      </div>
      <p className="mt-0.5 text-xs text-admin-text-secondary">{notification.description}</p>
      <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-admin-text-secondary/80">
        {notification.time}
      </p>
    </div>
  )
}

function AdminNotifications() {
  const [open, setOpen] = useState(false)
  const [notifications] = useState(SAMPLE_NOTIFICATIONS)
  const containerRef = useRef(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    if (!open) return
    const handleClick = (event) => {
      if (!containerRef.current) return
      if (!containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => {
      document.removeEventListener('mousedown', handleClick)
    }
  }, [open])

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div ref={containerRef} className="relative">
        <button
          type="button"
          className="relative grid h-10 w-10 place-items-center rounded-xl text-admin-text-secondary hover:bg-admin-bg hover:text-admin-text"
          aria-label="Notifications"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 ? (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-admin-gold px-1 text-[10px] font-semibold text-white shadow-sm">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </button>
        {open ? (
          <div className="absolute right-0 top-11 z-30 w-80 origin-top-right rounded-2xl border border-admin-border bg-white shadow-xl shadow-black/10 focus:outline-none">
            <div className="flex items-center justify-between gap-2 border-b border-admin-border/80 px-4 py-3">
              <p className="text-sm font-semibold text-admin-primary">Notifications</p>
              <span className="rounded-full bg-admin-bg px-2 py-0.5 text-[11px] font-medium text-admin-text-secondary">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </span>
            </div>
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-admin-text-secondary">
                No notifications yet. Activity will appear here.
              </div>
            ) : (
              <div className="max-h-80 space-y-2 overflow-y-auto px-3 py-3">
                {notifications.map((notification) => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function titleFromPath(pathname) {
  const seg = String(pathname || '').split('/').filter(Boolean).slice(1)
  if (!seg.length) return { title: 'Dashboard', crumbs: ['Admin'] }
  const crumbs = ['Admin', ...seg.map((s) => s.replace(/-/g, ' '))]
  const raw = seg[seg.length - 1]
  const title = raw
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase())
  return { title, crumbs: crumbs.map((c) => c.replace(/\b\w/g, (m) => m.toUpperCase())) }
}

export function AdminHeader({ onOpenSidebar }) {
  const { adminUser, logout } = useAdminAuth()
  const { pathname } = useLocation()
  const { title, crumbs } = titleFromPath(pathname)

  return (
    <header className="sticky top-0 z-20 border-b border-admin-border bg-white/80 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="rounded-xl p-2 text-admin-text-secondary hover:bg-admin-bg hover:text-admin-text md:hidden"
            onClick={onOpenSidebar}
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <p className="hidden text-xs font-semibold text-admin-text-secondary sm:block">
              {crumbs.join(' / ')}
            </p>
            <h1 className="truncate font-heading text-xl font-semibold text-admin-primary">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <AdminNotifications />

          <div className="max-w-[160px] truncate text-sm font-medium text-admin-text sm:max-w-[200px]">
            {adminUser?.name}
          </div>

          <AdminButton variant="secondary" size="sm" onClick={logout}>
            Logout
          </AdminButton>
        </div>
      </div>
    </header>
  )
}
