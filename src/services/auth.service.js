import { sharedStore } from './sharedStore'
const SELLER_STATE_KEY = 'sellerState'

function readSellerState() {
  try {
    const raw = localStorage.getItem(SELLER_STATE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeSellerState(state) {
  localStorage.setItem(SELLER_STATE_KEY, JSON.stringify(state))
}

export const authService = {
  login: async ({ email }) => {
    await sharedStore.upsertSellerFromState()
    const existing = readSellerState()
    const user = existing || {
      id: `seller_${Date.now()}`,
      fullName: 'Artisan Seller',
      mobile: '',
      email,
      sellerStatus: 'incomplete_profile',
      onboardingStep: 1,
      profileCompleted: false,
      verificationSubmitted: false,
      mobileVerified: false,
      emailVerified: false,
      otpSent: { mobile: false, email: false },
      otpVerified: { mobile: false, email: false },
      resendCooldown: { mobile: 0, email: 0 },
      verificationLoading: { mobile: false, email: false },
      otpAttempts: { mobile: 0, email: 0 },
      otpStore: { mobile: null, email: null },
      onboardingData: {},
    }

    if (user.sellerStatus === 'suspended') {
      return Promise.reject({
        response: {
          data: {
            message: 'Account suspended. Please contact support.',
          },
        },
      })
    }

    await sharedStore.upsertSellerFromState()
    return Promise.resolve({
      data: { token: 'demo-jwt-token', user },
    })
  },
  register: async ({ fullName, mobile, email, password: _password }) => {
    // Password is not persisted in this mock implementation.
    const user = {
      id: `seller_${Date.now()}`,
      fullName,
      mobile,
      email,
      sellerStatus: 'incomplete_profile',
      onboardingStep: 1,
      profileCompleted: false,
      verificationSubmitted: false,
      mobileVerified: false,
      emailVerified: false,
      otpSent: { mobile: false, email: false },
      otpVerified: { mobile: false, email: false },
      resendCooldown: { mobile: 0, email: 0 },
      verificationLoading: { mobile: false, email: false },
      otpAttempts: { mobile: 0, email: 0 },
      otpStore: { mobile: null, email: null },
      onboardingData: {},
    }
    writeSellerState(user)
    await sharedStore.upsertSellerFromState()
    return Promise.resolve({ data: { token: 'demo-jwt-token', user } })
  },
  forgotPassword: async (payload) => Promise.resolve({ data: payload }),
  getProfile: async () => {
    await sharedStore.upsertSellerFromState()
    const user = readSellerState()
    if (!user) {
      return Promise.resolve({
        data: {
          fullName: 'Artisan Seller',
          mobile: '',
          email: '',
          sellerStatus: 'incomplete_profile',
          onboardingStep: 1,
          profileCompleted: false,
          verificationSubmitted: false,
          mobileVerified: false,
          emailVerified: false,
          otpSent: { mobile: false, email: false },
          otpVerified: { mobile: false, email: false },
          resendCooldown: { mobile: 0, email: 0 },
          verificationLoading: { mobile: false, email: false },
          otpAttempts: { mobile: 0, email: 0 },
          otpStore: { mobile: null, email: null },
          onboardingData: {},
        },
      })
    }
    return Promise.resolve({ data: user })
  },
}
