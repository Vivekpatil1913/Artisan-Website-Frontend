import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { authService } from '../services/auth.service'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    authService
      .getProfile()
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== 'sellerState') return
      if (!event.newValue) return
      try {
        const next = JSON.parse(event.newValue)
        setUser(next)
      } catch {
        // no-op
      }
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const persistUser = (nextUser) => {
    setUser(nextUser)
    localStorage.setItem('sellerState', JSON.stringify(nextUser))
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      sellerStatus: user?.sellerStatus || 'incomplete_profile',
      onboardingStep: user?.onboardingStep || 1,
      profileCompleted: Boolean(user?.profileCompleted),
      verificationSubmitted: Boolean(user?.verificationSubmitted),
      mobileVerified: Boolean(user?.mobileVerified),
      emailVerified: Boolean(user?.emailVerified),
      otpSent: user?.otpSent || { mobile: false, email: false },
      otpVerified: user?.otpVerified || { mobile: false, email: false },
      resendCooldown: user?.resendCooldown || { mobile: 0, email: 0 },
      verificationLoading: user?.verificationLoading || {
        mobile: false,
        email: false,
      },
      setOnboardingStep: (step) => {
        if (!user) return
        persistUser({ ...user, onboardingStep: step })
      },
      setSellerStatus: (sellerStatus) => {
        if (!user) return
        persistUser({ ...user, sellerStatus })
      },
      updateUser: (patch) => {
        if (!user) return
        persistUser({ ...user, ...patch })
      },
      refreshUser: async () => {
        const res = await authService.getProfile()
        persistUser(res.data)
        return res.data
      },
      login: async (payload) => {
        const res = await authService.login(payload)
        localStorage.setItem('token', res.data.token)
        persistUser(res.data.user)
        toast.success('Login successful')
      },
      register: async (payload) => {
        const res = await authService.register(payload)
        localStorage.setItem('token', res.data.token)
        persistUser(res.data.user)
        toast.success('Registration successful')
      },
      logout: () => {
        localStorage.removeItem('token')
        localStorage.removeItem('sellerState')
        setUser(null)
        toast.success('Logged out')
      },
    }),
    [loading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
