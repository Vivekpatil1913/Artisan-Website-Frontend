import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAdminAuth } from '../../context/useAdminAuth'
import { AdminButton } from '../../ui/AdminButton'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { AdminInput, AdminLabel } from '../../ui/AdminInput'

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-admin-text">{label}</p>
        {description ? <p className="mt-0.5 text-xs text-admin-text-secondary">{description}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-admin-purple' : 'bg-admin-border'}`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${checked ? 'left-5' : 'left-0.5'}`}
        />
      </button>
    </div>
  )
}

export default function AdminSettingsPage() {
  const { adminUser } = useAdminAuth()
  const [name, setName] = useState(adminUser?.name || '')
  const [email, setEmail] = useState(adminUser?.email || '')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [notifyEmail, setNotifyEmail] = useState(true)
  const [notifyOrders, setNotifyOrders] = useState(true)
  const [notifyPayouts, setNotifyPayouts] = useState(false)
  const [theme, setTheme] = useState('light')

  const handleSave = () => {
    if (password || password2) {
      if (password.length < 8) {
        toast.error('Password must be at least 8 characters')
        return
      }
      if (password !== password2) {
        toast.error('Passwords do not match')
        return
      }
    }
    toast.success('Settings saved (demo — not persisted to server)')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <AdminCard className="p-4 sm:p-5">
        <AdminCardHeader title="Settings" subtitle="Manage your admin preferences. Changes here are for UI demo only." />
      </AdminCard>

      <AdminCard className="p-4 sm:p-5">
        <AdminCardHeader title="Profile" subtitle="Display name and contact email." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <AdminLabel htmlFor="set-name">Name</AdminLabel>
            <AdminInput id="set-name" className="mt-1" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <AdminLabel htmlFor="set-email">Email</AdminLabel>
            <AdminInput
              id="set-email"
              type="email"
              className="mt-1"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
        </div>
      </AdminCard>

      <AdminCard className="p-4 sm:p-5">
        <AdminCardHeader title="Password" subtitle="Update your sign-in password." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <AdminLabel htmlFor="set-pw">New password</AdminLabel>
            <AdminInput
              id="set-pw"
              type="password"
              className="mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Leave blank to keep current"
            />
          </div>
          <div className="sm:col-span-2">
            <AdminLabel htmlFor="set-pw2">Confirm password</AdminLabel>
            <AdminInput
              id="set-pw2"
              type="password"
              className="mt-1"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              autoComplete="new-password"
            />
          </div>
        </div>
      </AdminCard>

      <AdminCard className="p-4 sm:p-5">
        <AdminCardHeader title="Notifications" subtitle="Choose what we surface in your inbox and alerts." />
        <div className="mt-2 divide-y divide-admin-border/60">
          <ToggleRow
            label="Email summaries"
            description="Weekly digest of platform activity."
            checked={notifyEmail}
            onChange={setNotifyEmail}
          />
          <ToggleRow label="Order alerts" description="New orders and cancellations." checked={notifyOrders} onChange={setNotifyOrders} />
          <ToggleRow
            label="Payout reminders"
            description="Pending settlement notices."
            checked={notifyPayouts}
            onChange={setNotifyPayouts}
          />
        </div>
      </AdminCard>

      <AdminCard className="p-4 sm:p-5">
        <AdminCardHeader title="Appearance" subtitle="Theme preference for this console." />
        <div className="mt-4">
          <AdminLabel htmlFor="set-theme">Theme</AdminLabel>
          <select
            id="set-theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="mt-1 h-11 w-full max-w-xs rounded-xl border-0 bg-white px-3 text-sm text-admin-text ring-1 ring-admin-border focus:outline-none focus:ring-2 focus:ring-admin-purple/30"
          >
            <option value="light">Light</option>
            <option value="dark">Dark (preview)</option>
            <option value="system">Match system</option>
          </select>
          <p className="mt-2 text-xs text-admin-text-secondary">Dark mode is a placeholder; full theming can ship later.</p>
        </div>
      </AdminCard>

      <div className="flex justify-end">
        <AdminButton type="button" onClick={handleSave}>
          Save changes
        </AdminButton>
      </div>
    </div>
  )
}
