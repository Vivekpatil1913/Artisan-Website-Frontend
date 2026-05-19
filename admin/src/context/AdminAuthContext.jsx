import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { sharedStore } from '../../../src/services/sharedStore'
import { admins, ADMIN_MFA_PENDING_KEY, ADMIN_SESSION_KEY, readAdminMfaPending, readAdminSession } from './adminAuthData'
import { AdminAuthContext } from './AdminAuthContextValue'

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(readAdminSession())
  const [mfaPendingUser, setMfaPendingUser] = useState(readAdminMfaPending())

  const persist = (next) => {
    setSession(next)
    if (next) localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(next))
    else localStorage.removeItem(ADMIN_SESSION_KEY)
  }

  const persistMfaPending = (next) => {
    setMfaPendingUser(next)
    if (next) localStorage.setItem(ADMIN_MFA_PENDING_KEY, JSON.stringify(next))
    else localStorage.removeItem(ADMIN_MFA_PENDING_KEY)
  }

  const value = useMemo(
    () => ({
      adminUser: session?.adminUser || null,
      isAdminAuthenticated: Boolean(session?.adminUser),
      mfaPendingUser,
      login: async ({ email, password }) => {
        const user = admins.find((item) => item.email.toLowerCase() === String(email || '').toLowerCase())
        if (!user || user.password !== password) {
          throw new Error('Invalid admin credentials')
        }
        const pending = { id: user.id, email: user.email, issuedAt: Date.now() }
        console.debug('[admin-auth] login ok → mfa pending', pending)
        persistMfaPending(pending)
        toast.success('OTP sent to registered channel')
        return { ok: true }
      },
      verifyMfa: async ({ otp }) => {
        if (!mfaPendingUser) throw new Error('MFA session expired')
        if (String(otp) !== '123456') throw new Error('Invalid OTP')
        const user = admins.find((item) => item.id === mfaPendingUser.id)
        if (!user) throw new Error('Admin not found')
        const nextSession = {
          adminUser: { id: user.id, name: user.name, email: user.email, role: user.role },
          token: `admin-${user.id}-${Date.now()}`,
          mfaVerified: true,
          issuedAt: Date.now(),
        }
        console.debug('[admin-auth] mfa verified → persist adminAuth', nextSession)
        persist(nextSession)
        await sharedStore.createAuditEntry({
          type: 'ADMIN_LOGIN',
          adminId: user.id,
          adminName: user.name,
          reason: `Role ${user.role} login`,
        })
        persistMfaPending(null)
        toast.success('Admin session started')
      },
      logout: () => {
        console.debug('[admin-auth] logout')
        persist(null)
        persistMfaPending(null)
        toast.success('Admin logged out')
      },
      hasRole: (allowedRoles) => {
        const role = session?.adminUser?.role
        if (!role) return false
        return allowedRoles.includes(role)
      },
    }),
    [mfaPendingUser, session],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
