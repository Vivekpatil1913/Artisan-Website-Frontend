import { api } from './api'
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

function defaultSellerState() {
  return {
    fullName: '',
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
  }
}

function safeSellerState() {
  return readSellerState() || defaultSellerState()
}

function generateReferenceId() {
  const part = Math.random().toString(16).slice(2, 8).toUpperCase()
  return `AH-${Date.now().toString(36).toUpperCase()}-${part}`
}

function buildOnboardingFormData({ payload, files }) {
  const formData = new FormData()

  formData.append('sellerType', payload?.sellerType || '')
  formData.append('craftCategory', payload?.craftCategory || '')
  formData.append('shopName', payload?.shopName || '')
  formData.append('aadhaarNumber', payload?.aadhaarNumber || '')
  formData.append('panNumber', payload?.panNumber || '')
  formData.append('bankAccount', payload?.bankAccount || '')
  formData.append('ifscCode', payload?.ifscCode || '')

  if (files?.logo) formData.append('logo', files.logo)
  if (files?.banner) formData.append('banner', files.banner)
  if (files?.aadhaarFile) formData.append('aadhaarFile', files.aadhaarFile)
  if (files?.panFile) formData.append('panFile', files.panFile)

  return formData
}

export const onboardingService = {
  getDraft: async () => {
    return Promise.resolve({ data: safeSellerState() })
  },

  sendOtp: async ({ channel }) => {
    const seller = safeSellerState()
    const updated = { ...seller }

    const resendMs = 30000
    const otpTtlMs = 5 * 60 * 1000

    const IS_DEV =
      import.meta.env?.DEV === true ||
      import.meta.env?.MODE === 'development' ||
      import.meta.env?.VITE_MOCK_OTP === 'true'

    const code = IS_DEV ? '123456' : String(Math.floor(100000 + Math.random() * 900000))

    updated.otpSent = { ...(seller.otpSent || {}), [channel]: true }
    updated.otpVerified = { ...(seller.otpVerified || {}), [channel]: false }
    updated.verificationLoading = {
      ...(seller.verificationLoading || {}),
      [channel]: false,
    }
    updated.resendCooldown = {
      ...(seller.resendCooldown || {}),
      [channel]: Date.now() + resendMs,
    }
    updated.otpAttempts = {
      ...(seller.otpAttempts || {}),
      [channel]: 0,
    }
    updated.otpStore = {
      ...(seller.otpStore || {}),
      [channel]: { otp: code, expiresAt: Date.now() + otpTtlMs },
    }

    writeSellerState(updated)
    return Promise.resolve({ data: updated })
  },

  resendOtp: async ({ channel }) => {
    const seller = safeSellerState()
    const now = Date.now()
    const cooldownUntil = seller.resendCooldown?.[channel] || 0
    if (cooldownUntil > now) {
      return Promise.reject({ response: { data: { message: 'Resend cooldown active' } } })
    }
    return onboardingService.sendOtp({ channel })
  },

  verifyOtp: async ({ channel, otp }) => {
    const seller = safeSellerState()
    const expected = seller.otpStore?.[channel]

    const attemptNext = (seller.otpAttempts?.[channel] || 0) + 1
    const maxAttempts = 5

    const baseUpdated = {
      ...seller,
      verificationLoading: {
        ...(seller.verificationLoading || {}),
        [channel]: false,
      },
      otpAttempts: { ...(seller.otpAttempts || {}), [channel]: attemptNext },
    }

    if (attemptNext > maxAttempts) {
      return Promise.resolve({
        data: { channel, verified: false, message: 'Too many attempts' },
        seller: baseUpdated,
      })
    }

    if (!expected) {
      return Promise.resolve({
        data: {
          channel,
          verified: false,
          message: 'OTP expired or not sent',
        },
        seller: baseUpdated,
      })
    }

    if (expected.expiresAt < Date.now()) {
      return Promise.resolve({
        data: { channel, verified: false, message: 'OTP expired' },
        seller: baseUpdated,
      })
    }

    const IS_DEV =
      import.meta.env?.DEV === true ||
      import.meta.env?.MODE === 'development' ||
      import.meta.env?.VITE_MOCK_OTP === 'true'

    const incoming = String(otp || '')

    const ok =
      incoming === String(expected.otp) ||
      (IS_DEV && incoming === '123456')

    const updated = {
      ...baseUpdated,
    }

    if (!ok) {
      writeSellerState(updated)
      return Promise.resolve({
        data: {
          channel,
          verified: false,
          message: 'Invalid verification code',
        },
        seller: updated,
      })
    }

    if (channel === 'mobile') {
      updated.mobileVerified = true
    }
    if (channel === 'email') {
      updated.emailVerified = true
    }

    updated.otpVerified = { ...(seller.otpVerified || {}), [channel]: true }
    // Clear store after success to prevent replay.
    updated.otpStore = { ...(seller.otpStore || {}), [channel]: null }

    writeSellerState(updated)
    return Promise.resolve({
      data: {
        channel,
        verified: true,
        message: 'Verified',
      },
      seller: updated,
    })
  },

  saveOnboardingStep: async ({ step, data }) => {
    const seller = safeSellerState()
    const onboardingData = { ...(seller.onboardingData || {}) }
    onboardingData[`step${step}`] = data

    const nextStep = Math.max(1, Math.min(5, step))
    const updated = {
      ...seller,
      onboardingStep: nextStep,
      onboardingData,
    }
    writeSellerState(updated)
    return Promise.resolve({ data: updated })
  },

  submitVerification: async ({ payload, files, finalStepData: _finalStepData }) => {
    const token = localStorage.getItem('token')
    const formData = buildOnboardingFormData({ payload, files })

    console.log('[onboarding.submit] token exists:', Boolean(token))
    console.log('[onboarding.submit] payload:', payload)
    console.log('[onboarding.submit] files:', {
      logo: files?.logo ? { name: files.logo.name, size: files.logo.size } : null,
      banner: files?.banner ? { name: files.banner.name, size: files.banner.size } : null,
      aadhaarFile: files?.aadhaarFile
        ? { name: files.aadhaarFile.name, size: files.aadhaarFile.size }
        : null,
      panFile: files?.panFile ? { name: files.panFile.name, size: files.panFile.size } : null,
    })

    try {
      const response = await api.post('/seller/onboarding/submit', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // submit flow has explicit error handling + fallback; avoid duplicate generic toast
        suppressErrorToast: true,
      })

      const seller = safeSellerState()
      const updated = {
        ...seller,
        ...(response?.data?.user || {}),
        sellerStatus: 'pending_verification',
        profileCompleted: true,
        verificationSubmitted: true,
      }
      writeSellerState(updated)
      return { data: updated, response: response.data }
    } catch (err) {
      console.error('[onboarding.submit] response error:', err?.response?.data)

      // Development-safe fallback when backend endpoint is unavailable.
      const isFallbackAllowed =
        import.meta.env?.DEV &&
        (String(api.defaults.baseURL || '').includes('mock.artisanhub.local') ||
          err?.code === 'ENOTFOUND' ||
          err?.response?.status === 404)

      if (!isFallbackAllowed) throw err

      const seller = safeSellerState()
      const referenceId = generateReferenceId()
      const updated = {
        ...seller,
        sellerStatus: 'pending_verification',
        profileCompleted: true,
        verificationSubmitted: true,
        onboardingStep: 5,
        referenceId,
        estimatedApprovalTime: '3-5 business days',
        onboardingData: {
          ...(seller.onboardingData || {}),
          // Keep only safe summary to avoid localStorage quota issues.
          step5: {
            submittedAt: new Date().toISOString(),
            sellerType: payload?.sellerType || '',
            craftCategory: payload?.craftCategory || '',
            shopName: payload?.shopName || '',
            aadhaarNumberLast4: String(payload?.aadhaarNumber || '').slice(-4),
            panNumber: payload?.panNumber || '',
            bankAccountLast4: String(payload?.bankAccount || '').slice(-4),
            ifscCode: payload?.ifscCode || '',
          },
        },
      }
      writeSellerState(updated)
      return { data: updated, response: { message: 'Submitted (mock fallback)' } }
    }

  },

  uploadKycDocs: async ({ kycStepData }) => {
    const seller = safeSellerState()
    const onboardingData = { ...(seller.onboardingData || {}) }
    onboardingData.step4 = { ...(onboardingData.step4 || {}), ...kycStepData }
    const updated = { ...seller, onboardingData }
    writeSellerState(updated)
    return Promise.resolve({ data: updated })
  },

  checkSellerApprovalStatus: async () => {
    const seller = safeSellerState()
    await sharedStore.upsertSellerFromState()
    const linked = await sharedStore.getSellerById(seller.id || sharedStore.getCurrentSellerId())
    const resolvedStatus = linked?.sellerStatus || seller.sellerStatus
    if (resolvedStatus !== seller.sellerStatus) {
      const updatedSeller = { ...seller, sellerStatus: resolvedStatus }
      writeSellerState(updatedSeller)
    }
    return Promise.resolve({
      data: {
        sellerStatus: resolvedStatus,
        referenceId: seller.referenceId || null,
        estimatedApprovalTime: seller.estimatedApprovalTime || null,
      },
    })
  },

  requestReapply: async () => {
    const seller = safeSellerState()
    const sellerId = seller.id || sharedStore.getCurrentSellerId()
    const updated = await sharedStore.updateSellerStatus({
      sellerId,
      nextStatus: 'incomplete_profile',
      reason: 'Seller requested re-apply',
      adminId: 'seller_self',
      adminName: 'Seller',
    })
    const next = {
      ...seller,
      sellerStatus: 'incomplete_profile',
      rejectionReason: null,
      onboardingStep: 1,
      profileCompleted: false,
      verificationSubmitted: false,
      id: updated.id,
    }
    writeSellerState(next)
    return { data: next }
  },

  detectBankFromIfsc: async ({ ifsc }) => {
    // Mock bank detection using simple mapping
    const x = String(ifsc || '').toUpperCase()
    if (!x) return Promise.resolve({ data: { bankName: null } })
    if (x.startsWith('SBIN')) return Promise.resolve({ data: { bankName: 'SBI' } })
    if (x.startsWith('HDFC')) return Promise.resolve({ data: { bankName: 'HDFC' } })
    if (x.startsWith('ICIC')) return Promise.resolve({ data: { bankName: 'ICICI' } })
    return Promise.resolve({ data: { bankName: 'Bank (detected)' } })
  },
}

