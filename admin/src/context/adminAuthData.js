export const ADMIN_SESSION_KEY = 'adminAuth'
const LEGACY_ADMIN_SESSION_KEY = 'adminSession'
export const ADMIN_MFA_PENDING_KEY = 'adminMfaPending'

export const admins = [
  { id: 'a_super', name: 'Super Admin', email: 'superadmin@artisan.com', role: 'SUPER', password: 'Admin@123' },
  { id: 'a_ops', name: 'Ops Admin', email: 'ops@artisan.com', role: 'OPS', password: 'Admin@123' },
  { id: 'a_fin', name: 'Finance Admin', email: 'finance@artisan.com', role: 'FINANCE', password: 'Admin@123' },
  { id: 'a_support', name: 'Support Admin', email: 'support@artisan.com', role: 'SUPPORT', password: 'Admin@123' },
]

export function readAdminSession() {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY) || localStorage.getItem(LEGACY_ADMIN_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function readAdminMfaPending() {
  try {
    const raw = localStorage.getItem(ADMIN_MFA_PENDING_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

