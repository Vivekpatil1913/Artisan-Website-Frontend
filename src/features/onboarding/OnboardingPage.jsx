import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'

import { useAuth } from '../../context/AuthContext'
import { onboardingService } from '../../services/onboarding.service'
import { Button } from '../../components/ui/Button'
import { SecureUploadCard } from '../../components/ui/SecureUploadCard'
import { HorizontalOnboardingStepper } from '../../components/ui/HorizontalOnboardingStepper'
import { ApprovalBanner } from '../../components/ui/ApprovalBanner'
import { SkeletonCard } from '../../components/feedback/SkeletonCard'
import { OTPVerificationModal } from '../../components/dialogs/OTPVerificationModal'

const slugify = (s) =>
  String(s || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')

function dataUrlToFile(dataUrl, filename) {
  if (!dataUrl || !String(dataUrl).startsWith('data:')) return null
  const [meta, data] = dataUrl.split(',')
  if (!meta || !data) return null
  const mimeMatch = /data:(.*?);base64/.exec(meta)
  const mime = mimeMatch?.[1] || 'application/octet-stream'
  const binary = atob(data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return new File([bytes], filename, { type: mime })
}

const Step1Schema = z.object({
  sellerType: z.enum(['individual', 'asg']),
  displayName: z.string().min(2, 'Name is required'),
  craftCategory: z.string().min(2, 'Craft category is required'),
  yearsExperience: z
    .number({ invalid_type_error: 'Years must be a number' })
    .min(0, 'Invalid years'),
  monthlyCapacity: z
    .number({ invalid_type_error: 'Monthly capacity must be a number' })
    .min(1, 'Invalid capacity'),
})

const Step2Schema = z.object({
  mobileNumber: z
    .string()
    .regex(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number'),
  emailAddress: z.string().email('Enter a valid email address'),
  mobileVerified: z.boolean(),
  emailVerified: z.boolean(),
})

const Step3Schema = z.object({
  shopName: z.string().min(2, 'Shop name is required'),
  shopSlug: z.string().min(2, 'Shop slug is required'),
  shopDescription: z.string().min(10, 'Add a short description'),
  logoBase64: z.string().min(1, 'Logo upload is required'),
  bannerBase64: z.string().min(1, 'Banner upload is required'),
  address: z.string().min(5, 'Address is required'),
  district: z.string().min(2, 'District is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Pincode must be 6 digits'),
})

const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/
const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
const aadhaarRegex = /^[0-9]{12}$/

const Step4Schema = z.object({
  aadhaarNumber: z.string().regex(aadhaarRegex, 'Aadhaar must be 12 digits'),
  panNumber: z.string().regex(panRegex, 'Enter a valid PAN'),
  aadhaarUploadBase64: z.string().min(1, 'Aadhaar upload is required'),
  panUploadBase64: z.string().min(1, 'PAN upload is required'),
  bankAccountNumber: z
    .string()
    .regex(/^[0-9]{9,18}$/, 'Account number must be 9 to 18 digits'),
  ifscCode: z.string().regex(ifscRegex, 'Enter a valid IFSC'),
  accountHolderName: z.string().min(2, 'Account holder name is required'),
  bankName: z.string().optional(),
})

export default function OnboardingPage() {
  const navigate = useNavigate()
  const {
    user,
    onboardingStep,
    setOnboardingStep,
    updateUser,
    refreshUser,
    mobileVerified,
    emailVerified,
    otpSent,
    otpVerified,
    resendCooldown,
    verificationLoading,
  } = useAuth()

  const sellerStatus = user?.sellerStatus || 'incomplete_profile'
  const onboardingData = user?.onboardingData || {}

  const [activeStep, setActiveStep] = useState(onboardingStep || 1)
  const [saving, setSaving] = useState(false)
  const [bankNameDetected, setBankNameDetected] = useState(
    onboardingData?.step4?.bankName || '',
  )
  const [logoBase64, setLogoBase64] = useState(onboardingData?.step3?.logoBase64 || '')
  const [bannerBase64, setBannerBase64] = useState(onboardingData?.step3?.bannerBase64 || '')
  const [logoFile, setLogoFile] = useState(null)
  const [bannerFile, setBannerFile] = useState(null)
  const [aadhaarUploadBase64, setAadhaarUploadBase64] = useState(
    onboardingData?.step4?.aadhaarUploadBase64 || '',
  )
  const [panUploadBase64, setPanUploadBase64] = useState(
    onboardingData?.step4?.panUploadBase64 || '',
  )
  const [aadhaarFile, setAadhaarFile] = useState(null)
  const [panFile, setPanFile] = useState(null)
  const [otpModalChannel, setOtpModalChannel] = useState(null)
  const [sendOtpLoading, setSendOtpLoading] = useState(false)

  useEffect(() => {
    if (onboardingStep && onboardingStep !== activeStep) {
      setActiveStep(onboardingStep)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardingStep])

  const persistStep = async (step, data) => {
    setSaving(true)
    try {
      const res = await onboardingService.saveOnboardingStep({ step, data })
      updateUser(res.data)
    } catch {
      // keep silent here; form submit buttons show failures when needed
    } finally {
      setSaving(false)
    }
  }

  const step1 = onboardingData?.step1 || {}
  const step2 = onboardingData?.step2 || {}
  const step3 = onboardingData?.step3 || {}
  const step4 = onboardingData?.step4 || {}

  // Step 1 form
  const step1Form = useForm({
    resolver: zodResolver(Step1Schema),
    mode: 'onChange',
    defaultValues: {
      sellerType: step1.sellerType || 'individual',
      displayName: step1.displayName || '',
      craftCategory: step1.craftCategory || '',
      yearsExperience: step1.yearsExperience ?? 0,
      monthlyCapacity: step1.monthlyCapacity ?? 1,
    },
  })
  const {
    register: register1,
    handleSubmit: handleSubmit1,
    watch: watch1,
    trigger: trigger1,
    formState: { errors: errors1, isValid: isValid1 },
  } = step1Form

  const step1Values = watch1()
  useEffect(() => {
    if (!isValid1) return
    const t = setTimeout(() => {
      persistStep(1, step1Values)
    }, 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValid1, JSON.stringify(step1Values)])

  // Step 2 form
  const step2Form = useForm({
    resolver: zodResolver(Step2Schema),
    mode: 'onChange',
    defaultValues: {
      mobileNumber: step2.mobileNumber || '',
      emailAddress: step2.emailAddress || '',
      mobileVerified: Boolean(mobileVerified || step2.mobileVerified),
      emailVerified: Boolean(emailVerified || step2.emailVerified),
    },
  })
  const {
    register: register2,
    handleSubmit: handleSubmit2,
    watch: watch2,
    setValue: setValue2,
    trigger: trigger2,
    formState: { errors: errors2, isValid: isValid2 },
  } = step2Form
  const step2Values = watch2()
  const mobileReady = /^[0-9]{10}$/.test(String(step2Values.mobileNumber || ''))
  const emailReady = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    String(step2Values.emailAddress || ''),
  )

  useEffect(() => {
    if (!isValid2) return
    const t = setTimeout(() => {
      persistStep(2, step2Values)
    }, 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValid2, JSON.stringify(step2Values)])

  // Step 3 form
  const step3Form = useForm({
    resolver: zodResolver(Step3Schema),
    mode: 'onChange',
    defaultValues: {
      shopName: step3.shopName || '',
      shopSlug: step3.shopSlug || slugify(step3.shopName) || '',
      shopDescription: step3.shopDescription || '',
      logoBase64: step3.logoBase64 || '',
      bannerBase64: step3.bannerBase64 || '',
      address: step3.address || '',
      district: step3.district || '',
      state: step3.state || '',
      pincode: step3.pincode || '',
    },
  })
  const {
    register: register3,
    watch: watch3,
    setValue: setValue3,
    handleSubmit: handleSubmit3,
    trigger: trigger3,
    formState: { errors: errors3, isValid: isValid3 },
  } = step3Form
  const step3Values = watch3()

  useEffect(() => {
    // auto derive slug preview
    const derived = slugify(step3Values.shopName)
    if (derived && derived !== step3Values.shopSlug) setValue3('shopSlug', derived, { shouldValidate: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step3Values.shopName])

  useEffect(() => {
    if (!isValid3) return
    const t = setTimeout(() => persistStep(3, step3Values), 800)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValid3, JSON.stringify(step3Values)])

  // Step 4 form
  const step4Form = useForm({
    resolver: zodResolver(Step4Schema),
    mode: 'onChange',
    defaultValues: {
      aadhaarNumber: step4.aadhaarNumber || '',
      panNumber: step4.panNumber || '',
      aadhaarUploadBase64: step4.aadhaarUploadBase64 || '',
      panUploadBase64: step4.panUploadBase64 || '',
      bankAccountNumber: step4.bankAccountNumber || '',
      ifscCode: step4.ifscCode || '',
      accountHolderName: step4.accountHolderName || '',
      bankName: step4.bankName || '',
    },
  })
  const {
    register: register4,
    watch: watch4,
    setValue: setValue4,
    trigger: trigger4,
    formState: { errors: errors4, isValid: isValid4 },
  } = step4Form
  const step4Values = watch4()

  // IFSC bank auto-detection
  useEffect(() => {
    const ifsc = String(step4Values.ifscCode || '').toUpperCase()
    if (!ifsc || !ifscRegex.test(ifsc)) return

    const t = setTimeout(async () => {
      const res = await onboardingService.detectBankFromIfsc({ ifsc })
      if (res?.data?.bankName) {
        setBankNameDetected(res.data.bankName)
        setValue4('bankName', res.data.bankName, { shouldValidate: true })
      }
    }, 500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step4Values.ifscCode])

  useEffect(() => {
    if (!isValid4) return
    const t = setTimeout(() => persistStep(4, step4Values), 900)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValid4, JSON.stringify(step4Values)])

  const maskedMobile = useMemo(() => {
    const v = String(step2Values.mobileNumber || '')
    if (v.length !== 10) return '+91 XXXXXXXX'
    return `+91 XXXXXXXX${v.slice(-2)}`
  }, [step2Values.mobileNumber])

  const maskedEmail = useMemo(() => {
    const v = String(step2Values.emailAddress || '')
    if (!v) return 'your email'
    return v
  }, [step2Values.emailAddress])

  const canContinueFromStep2 = Boolean(
    step2Values.mobileVerified && step2Values.emailVerified,
  )

  const handleSendVerificationCode = async () => {
    if (sendOtpLoading) return
    if (!mobileReady || !emailReady) {
      toast.error('Enter a valid mobile number and email address')
      return
    }

    setSendOtpLoading(true)
    try {
      const mobileRes = await onboardingService.sendOtp({ channel: 'mobile' })
      updateUser(mobileRes.data)
      const emailRes = await onboardingService.sendOtp({ channel: 'email' })
      updateUser(emailRes.data)

      setValue2('mobileVerified', false, { shouldValidate: true })
      setValue2('emailVerified', false, { shouldValidate: true })

      setOtpModalChannel('mobile')
      toast.success('Verification code sent')
    } catch (e) {
      toast.error('Failed to send verification code. Try again.')
    } finally {
      setSendOtpLoading(false)
    }
  }

  const handleVerifyOtpForChannel = async (channel, otp) => {
    if (!otp) {
      return { verified: false, message: 'Invalid verification code' }
    }

    try {
      updateUser({
        verificationLoading: { ...(verificationLoading || {}), [channel]: true },
      })

      const res = await onboardingService.verifyOtp({ channel, otp })
      if (res?.seller) updateUser(res.seller)

      const verified = Boolean(res?.data?.verified)
      const message = res?.data?.message || 'Invalid verification code'

      if (channel === 'mobile') {
        setValue2('mobileVerified', verified, { shouldValidate: true })
      }
      if (channel === 'email') {
        setValue2('emailVerified', verified, { shouldValidate: true })
      }

      return { verified, message }
    } catch (e) {
      toast.error('Verification failed. Please try again.')
      return { verified: false, message: 'Invalid verification code' }
    } finally {
      // onboardingService returns verificationLoading=false in seller state, so no-op here.
    }
  }

  const handleResendOtpForChannel = async (channel) => {
    try {
      updateUser({
        verificationLoading: { ...(verificationLoading || {}), [channel]: true },
      })

      const res = await onboardingService.resendOtp({ channel })
      updateUser(res.data)

      toast.success('OTP resent successfully')
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to resend OTP')
      // Ensure loading is reset if mock API rejects.
      updateUser({
        verificationLoading: { ...(verificationLoading || {}), [channel]: false },
      })
    }
  }

  const handleChangeNumberForChannel = (channel) => {
    setOtpModalChannel(null)
    if (channel === 'mobile') setValue2('mobileVerified', false, { shouldValidate: true })
    if (channel === 'email') setValue2('emailVerified', false, { shouldValidate: true })

    updateUser({
      otpSent: { ...(otpSent || {}), [channel]: false },
      otpVerified: { ...(otpVerified || {}), [channel]: false },
      resendCooldown: { ...(resendCooldown || {}), [channel]: 0 },
      verificationLoading: {
        ...(verificationLoading || {}),
        [channel]: false,
      },
      otpStore: { ...(user?.otpStore || {}), [channel]: null },
      otpAttempts: { ...(user?.otpAttempts || {}), [channel]: 0 },
    })
  }

  const handleOtpContinueAfterSuccess = async (channel) => {
    setOtpModalChannel(null)

    if (channel === 'mobile') {
      if (!emailVerified) {
        setOtpModalChannel('email')
        return
      }
      // If email already verified, continue to Step 3.
      await persistStep(2, {
        ...step2Values,
        mobileVerified: true,
        emailVerified: true,
      })
      setOnboardingStep(3)
      setActiveStep(3)
      return
    }

    // channel === 'email'
    await persistStep(2, {
      ...step2Values,
      mobileVerified: true,
      emailVerified: true,
    })
    setOnboardingStep(3)
    setActiveStep(3)
  }

  const nextStep = async () => {
    if (activeStep === 1) {
      await handleSubmit1(async (v) => {
        await persistStep(1, v)
        setOnboardingStep(2)
        setActiveStep(2)
      })()
      return
    }
    if (activeStep === 2) {
      if (!canContinueFromStep2) {
        toast.error('Verify both mobile and email to continue')
        return
      }

      await handleSubmit2(async (v) => {
        await persistStep(2, v)
        setOnboardingStep(3)
        setActiveStep(3)
      })()
      return
    }
    if (activeStep === 3) {
      await handleSubmit3(async (v) => {
        await persistStep(3, v)
        setOnboardingStep(4)
        setActiveStep(4)
      })()
      return
    }
    if (activeStep === 4) {
      // Capture persisted upload data too
      await persistStep(4, { ...step4Values, aadhaarUploadBase64, panUploadBase64 })
      setOnboardingStep(5)
      setActiveStep(5)
      return
    }
  }

  const backStep = () => {
    if (activeStep === 1) return
    setOtpModalChannel(null)
    const prev = activeStep - 1
    setOnboardingStep(prev)
    setActiveStep(prev)
  }

  const handleSubmitAll = async () => {
    if (saving) return

    const [ok1, ok2, ok3, ok4] = await Promise.all([
      trigger1(),
      trigger2(),
      trigger3(),
      trigger4(),
    ])
    if (!ok1 || !ok2 || !ok3 || !ok4) {
      toast.error('Please complete all required onboarding fields')
      return
    }

    // Ensure step 2 OTPs are verified
    if (!step2Values.mobileVerified || !step2Values.emailVerified) {
      toast.error('Please verify both mobile and email OTPs.')
      return
    }

    const resolvedLogoFile =
      logoFile || dataUrlToFile(logoBase64, 'shop-logo.png')
    const resolvedBannerFile =
      bannerFile || dataUrlToFile(bannerBase64, 'shop-banner.png')
    const resolvedAadhaarFile =
      aadhaarFile || dataUrlToFile(aadhaarUploadBase64, 'aadhaar.png')
    const resolvedPanFile =
      panFile || dataUrlToFile(panUploadBase64, 'pan.png')

    if (!resolvedAadhaarFile || !resolvedPanFile) {
      toast.error('Please upload Aadhaar and PAN documents')
      return
    }

    setSaving(true)
    try {
      const res = await onboardingService.submitVerification({
        payload: {
          sellerType: step1Values.sellerType,
          craftCategory: step1Values.craftCategory,
          shopName: step3Values.shopName,
          aadhaarNumber: step4Values.aadhaarNumber,
          panNumber: step4Values.panNumber,
          bankAccount: step4Values.bankAccountNumber,
          ifscCode: step4Values.ifscCode,
        },
        files: {
          logo: resolvedLogoFile,
          banner: resolvedBannerFile,
          aadhaarFile: resolvedAadhaarFile,
          panFile: resolvedPanFile,
        },
        finalStepData: {
          step1: step1Values,
          step2: step2Values,
          step3: step3Values,
          step4: { ...step4Values, aadhaarUploadBase64, panUploadBase64 },
        },
      })
      console.log('Submit success')
      console.log('Fetching updated seller profile...')
      await refreshUser()
      updateUser(res.data)
      console.log('Redirecting...')
      toast.success('Seller application submitted for verification')
      navigate('/verification-pending')
    } catch (err) {
      console.error(err?.response?.data)
      console.log(err?.response)
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          'Submission failed',
      )
    } finally {
      setSaving(false)
    }
  }

  const stepTitle = useMemo(() => {
    if (activeStep === 1) return 'Step 1 — Seller Type & Craft'
    if (activeStep === 2) return 'Step 2 — Contact & Verification'
    if (activeStep === 3) return 'Step 3 — Shop Setup'
    if (activeStep === 4) return 'Step 4 — KYC & Bank Details'
    return 'Step 5 — Review & Submit'
  }, [activeStep])

  return (
    <div className="min-h-[calc(100svh-2rem)] bg-cream px-2 py-6 md:px-6">
      <div className="mx-auto max-w-[900px] space-y-5">
        <div className="rounded-[24px] bg-white p-5 shadow-card">
          <HorizontalOnboardingStepper currentStep={activeStep} />
        </div>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-5 rounded-[24px] bg-white p-5 shadow-card"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl text-navy">Seller Account Setup</h1>
          </div>
          <div className="sm:text-right">
            <div className="text-xs font-semibold text-text-secondary">
              {sellerStatus.replaceAll('_', ' ').toUpperCase()}
            </div>
          </div>
        </div>

          <ApprovalBanner
            sellerStatus={sellerStatus}
            referenceId={user?.referenceId}
          />

        <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="text-sm font-semibold text-navy">{stepTitle}</div>
              <div className="mt-1 text-xs text-text-secondary">
                Premium onboarding wizard with secure uploads and OTP verification.
              </div>
            </div>
            {saving ? (
              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-gold" />
                Saving...
              </div>
            ) : null}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeStep === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">
                    Seller Type
                  </span>
                  <select
                    {...register1('sellerType')}
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                  >
                    <option value="individual">Individual Artisan</option>
                    <option value="asg">Artisan Support Group (ASG)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">
                    {step1Values.sellerType === 'asg'
                      ? 'Group Name'
                      : 'Full Name'}
                  </span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register1('displayName')}
                    aria-invalid={Boolean(errors1.displayName)}
                  />
                  {errors1.displayName ? (
                    <span className="text-xs text-error">
                      {errors1.displayName.message}
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">
                    Craft Category
                  </span>
                  <select
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register1('craftCategory')}
                    aria-invalid={Boolean(errors1.craftCategory)}
                  >
                    <option value="">Select category</option>
                    <option value="Textile">Textile</option>
                    <option value="Handloom">Handloom</option>
                    <option value="Pottery">Pottery</option>
                    <option value="Decor">Decor</option>
                    <option value="Jewelry">Jewelry</option>
                    <option value="Woodwork">Woodwork</option>
                    <option value="Leather">Leather</option>
                    <option value="Painting">Painting</option>
                  </select>
                  {errors1.craftCategory ? (
                    <span className="text-xs text-error">
                      {errors1.craftCategory.message}
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">
                    Years Experience
                  </span>
                  <input
                    type="number"
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register1('yearsExperience', { valueAsNumber: true })}
                  />
                  {errors1.yearsExperience ? (
                    <span className="text-xs text-error">
                      {errors1.yearsExperience.message}
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">
                    Monthly Capacity
                  </span>
                  <input
                    type="number"
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register1('monthlyCapacity', { valueAsNumber: true })}
                  />
                  {errors1.monthlyCapacity ? (
                    <span className="text-xs text-error">
                      {errors1.monthlyCapacity.message}
                    </span>
                  ) : null}
                </label>
              </div>

              <div className="flex justify-between gap-3 pt-2">
                <div />
                <Button type="button" onClick={nextStep} disabled={!isValid1 || saving}>
                  Next
                </Button>
              </div>
            </motion.div>
          ) : null}

          {activeStep === 2 ? (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">Mobile Number</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register2('mobileNumber')}
                    aria-invalid={Boolean(errors2.mobileNumber)}
                  />
                  {errors2.mobileNumber ? (
                    <span className="text-xs text-error">{errors2.mobileNumber.message}</span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">Email Address</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register2('emailAddress')}
                    aria-invalid={Boolean(errors2.emailAddress)}
                  />
                  {errors2.emailAddress ? (
                    <span className="text-xs text-error">{errors2.emailAddress.message}</span>
                  ) : null}
                </label>
              </div>

              <div className="rounded-2xl border border-border-gray bg-light-gray/30 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-navy">
                      Verify your details
                    </div>
                    <div className="mt-1 text-xs text-text-secondary">
                      Send OTP to both mobile and email. Seller modules unlock after admin approval.
                    </div>
                    <div className="mt-3 text-[11px] text-text-muted">
                      For development, OTP is{' '}
                      <span className="font-semibold text-text-dark">123456</span>
                    </div>
                  </div>

                  <div className="w-full sm:w-auto">
                    <Button
                      type="button"
                      onClick={handleSendVerificationCode}
                      disabled={
                        sendOtpLoading ||
                        !mobileReady ||
                        !emailReady ||
                        Boolean(verificationLoading?.mobile || verificationLoading?.email)
                      }
                      className="w-full sm:w-auto"
                    >
                      {sendOtpLoading ? 'Sending…' : 'Send Verification Code'}
                    </Button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border-gray bg-white p-3">
                    <div className="text-xs font-semibold text-text-secondary">
                      Mobile
                    </div>
                    <div className="mt-1 text-sm font-semibold text-text-dark">
                      {maskedMobile}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <div className="text-xs font-semibold text-text-secondary">
                        {step2Values.mobileVerified ? (
                          <span className="text-success">Verified</span>
                        ) : otpSent?.mobile ? (
                          <span className="text-text-muted">Pending</span>
                        ) : (
                          <span className="text-text-muted">Not sent</span>
                        )}
                      </div>
                      {!step2Values.mobileVerified && otpSent?.mobile ? (
                        <button
                          type="button"
                          onClick={() => setOtpModalChannel('mobile')}
                          className="rounded-xl border border-border-gray bg-white px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-light-gray"
                        >
                          Verify
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border-gray bg-white p-3">
                    <div className="text-xs font-semibold text-text-secondary">
                      Email
                    </div>
                    <div className="mt-1 truncate text-sm font-semibold text-text-dark">
                      {maskedEmail}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <div className="text-xs font-semibold text-text-secondary">
                        {step2Values.emailVerified ? (
                          <span className="text-success">Verified</span>
                        ) : otpSent?.email ? (
                          <span className="text-text-muted">Pending</span>
                        ) : (
                          <span className="text-text-muted">Not sent</span>
                        )}
                      </div>
                      {!step2Values.emailVerified && otpSent?.email ? (
                        <button
                          type="button"
                          onClick={() => setOtpModalChannel('email')}
                          className="rounded-xl border border-border-gray bg-white px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-light-gray"
                        >
                          Verify
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={backStep}>
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={nextStep}
                  disabled={!canContinueFromStep2 || saving}
                >
                  Continue
                </Button>
              </div>

              <OTPVerificationModal
                open={otpModalChannel !== null}
                channelLabel={
                  otpModalChannel === 'mobile' ? 'mobile number' : 'email address'
                }
                maskedContact={
                  otpModalChannel === 'mobile'
                    ? maskedMobile
                    : maskedEmail
                }
                otpSent={otpModalChannel === 'mobile' ? otpSent?.mobile : otpSent?.email}
                otpVerified={
                  otpModalChannel === 'mobile' ? otpVerified?.mobile : otpVerified?.email
                }
                verificationLoading={
                  otpModalChannel === 'mobile'
                    ? verificationLoading?.mobile
                    : verificationLoading?.email
                }
                resendCooldownUntil={
                  otpModalChannel === 'mobile'
                    ? resendCooldown?.mobile
                    : resendCooldown?.email
                }
                resendLoading={
                  otpModalChannel === 'mobile'
                    ? verificationLoading?.mobile
                    : verificationLoading?.email
                }
                onVerify={(otp) =>
                  otpModalChannel
                    ? handleVerifyOtpForChannel(otpModalChannel, otp)
                    : { verified: false, message: 'Invalid verification code' }
                }
                onResend={() =>
                  otpModalChannel ? handleResendOtpForChannel(otpModalChannel) : null
                }
                onChangeNumber={() =>
                  otpModalChannel ? handleChangeNumberForChannel(otpModalChannel) : null
                }
                onContinueAfterSuccess={() =>
                  otpModalChannel ? handleOtpContinueAfterSuccess(otpModalChannel) : null
                }
              />
            </motion.div>
          ) : null}

          {activeStep === 3 ? (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">Shop Name</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register3('shopName')}
                    aria-invalid={Boolean(errors3.shopName)}
                  />
                  {errors3.shopName ? (
                    <span className="text-xs text-error">{errors3.shopName.message}</span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">Shop Slug Preview</span>
                  <input
                    readOnly
                    className="rounded-lg border border-border-gray bg-light-gray px-3 py-2 outline-none ring-gold/0"
                    value={step3Values.shopSlug ? `artisanhub/${step3Values.shopSlug}` : ''}
                    aria-label="Shop slug preview"
                  />
                  {errors3.shopSlug ? (
                    <span className="text-xs text-error">{errors3.shopSlug.message}</span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm md:col-span-2">
                  <span className="font-medium text-text-secondary">
                    Shop Description
                  </span>
                  <textarea
                    className="min-h-24 rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register3('shopDescription')}
                    aria-invalid={Boolean(errors3.shopDescription)}
                  />
                  {errors3.shopDescription ? (
                    <span className="text-xs text-error">{errors3.shopDescription.message}</span>
                  ) : null}
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <SecureUploadCard
                    title="Logo Upload"
                    helperText="Recommended: 1:1 PNG/JPG. Max 5MB."
                    accept="image/*"
                    initialPreviewSrc={logoBase64 || undefined}
                    fileValue={logoBase64 ? { name: 'Logo uploaded' } : null}
                    onFileChange={(file) => {
                      setLogoFile(file)
                      const reader = new FileReader()
                      reader.onload = () => {
                        const base64 = String(reader.result)
                        setLogoBase64(base64)
                        setValue3('logoBase64', base64, { shouldValidate: true })
                      }
                      reader.readAsDataURL(file)
                    }}
                  />
                  {errors3.logoBase64 ? (
                    <div className="text-xs text-error">{errors3.logoBase64.message}</div>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <SecureUploadCard
                    title="Banner Upload"
                    helperText="Recommended: 16:9 PNG/JPG. Max 5MB."
                    accept="image/*"
                    initialPreviewSrc={bannerBase64 || undefined}
                    fileValue={bannerBase64 ? { name: 'Banner uploaded' } : null}
                    onFileChange={(file) => {
                      setBannerFile(file)
                      const reader = new FileReader()
                      reader.onload = () => {
                        const base64 = String(reader.result)
                        setBannerBase64(base64)
                        setValue3('bannerBase64', base64, { shouldValidate: true })
                      }
                      reader.readAsDataURL(file)
                    }}
                  />
                  {errors3.bannerBase64 ? (
                    <div className="text-xs text-error">
                      {errors3.bannerBase64.message}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm md:col-span-2">
                  <span className="font-medium text-text-secondary">Address</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register3('address')}
                    aria-invalid={Boolean(errors3.address)}
                  />
                  {errors3.address ? (
                    <span className="text-xs text-error">{errors3.address.message}</span>
                  ) : null}
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">District</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register3('district')}
                    aria-invalid={Boolean(errors3.district)}
                  />
                  {errors3.district ? (
                    <span className="text-xs text-error">{errors3.district.message}</span>
                  ) : null}
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">State</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register3('state')}
                    aria-invalid={Boolean(errors3.state)}
                  />
                  {errors3.state ? (
                    <span className="text-xs text-error">{errors3.state.message}</span>
                  ) : null}
                </label>
                <label className="flex flex-col gap-1 text-sm md:col-span-2">
                  <span className="font-medium text-text-secondary">Pincode</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register3('pincode')}
                    aria-invalid={Boolean(errors3.pincode)}
                  />
                  {errors3.pincode ? (
                    <span className="text-xs text-error">{errors3.pincode.message}</span>
                  ) : null}
                </label>
              </div>

              <div className="flex justify-between gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={backStep}>
                  Back
                </Button>
                <Button type="button" onClick={nextStep} disabled={!isValid3 || saving}>
                  Next
                </Button>
              </div>
            </motion.div>
          ) : null}

          {activeStep === 4 ? (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">Aadhaar Number</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register4('aadhaarNumber')}
                    aria-invalid={Boolean(errors4.aadhaarNumber)}
                  />
                  {errors4.aadhaarNumber ? (
                    <span className="text-xs text-error">
                      {errors4.aadhaarNumber.message}
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">PAN Number</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register4('panNumber')}
                    aria-invalid={Boolean(errors4.panNumber)}
                  />
                  {errors4.panNumber ? (
                    <span className="text-xs text-error">{errors4.panNumber.message}</span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm md:col-span-2">
                  <span className="font-medium text-text-secondary">Bank Account Number</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register4('bankAccountNumber')}
                    aria-invalid={Boolean(errors4.bankAccountNumber)}
                  />
                  {errors4.bankAccountNumber ? (
                    <span className="text-xs text-error">
                      {errors4.bankAccountNumber.message}
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">IFSC Code</span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register4('ifscCode')}
                    aria-invalid={Boolean(errors4.ifscCode)}
                    style={{ textTransform: 'uppercase' }}
                  />
                  {errors4.ifscCode ? (
                    <span className="text-xs text-error">{errors4.ifscCode.message}</span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-text-secondary">Bank Detection</span>
                  <div className="rounded-lg border border-border-gray bg-light-gray px-3 py-2 text-sm text-text-secondary">
                    {bankNameDetected ? bankNameDetected : 'Enter valid IFSC'}
                  </div>
                </label>

                <label className="flex flex-col gap-1 text-sm md:col-span-2">
                  <span className="font-medium text-text-secondary">
                    Account Holder Name
                  </span>
                  <input
                    className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
                    {...register4('accountHolderName')}
                    aria-invalid={Boolean(errors4.accountHolderName)}
                  />
                  {errors4.accountHolderName ? (
                    <span className="text-xs text-error">
                      {errors4.accountHolderName.message}
                    </span>
                  ) : null}
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <SecureUploadCard
                    title="Aadhaar Upload"
                    helperText="Securely upload your Aadhaar document."
                    accept="image/*"
                    initialPreviewSrc={aadhaarUploadBase64 || undefined}
                    fileValue={
                      aadhaarUploadBase64 ? { name: 'Aadhaar uploaded' } : null
                    }
                    onFileChange={(file) => {
                      setAadhaarFile(file)
                      const reader = new FileReader()
                      reader.onload = () => {
                        const base64 = String(reader.result)
                        setAadhaarUploadBase64(base64)
                        setValue4(
                          'aadhaarUploadBase64',
                          base64,
                          { shouldValidate: true },
                        )
                      }
                      reader.readAsDataURL(file)
                    }}
                  />
                  {errors4.aadhaarUploadBase64 ? (
                    <div className="text-xs text-error">
                      {errors4.aadhaarUploadBase64.message}
                    </div>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <SecureUploadCard
                    title="PAN Upload"
                    helperText="Securely upload your PAN document."
                    accept="image/*"
                    initialPreviewSrc={panUploadBase64 || undefined}
                    fileValue={
                      panUploadBase64 ? { name: 'PAN uploaded' } : null
                    }
                    onFileChange={(file) => {
                      setPanFile(file)
                      const reader = new FileReader()
                      reader.onload = () => {
                        const base64 = String(reader.result)
                        setPanUploadBase64(base64)
                        setValue4(
                          'panUploadBase64',
                          base64,
                          { shouldValidate: true },
                        )
                      }
                      reader.readAsDataURL(file)
                    }}
                  />
                  {errors4.panUploadBase64 ? (
                    <div className="text-xs text-error">
                      {errors4.panUploadBase64.message}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex justify-between gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={backStep}>
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={nextStep}
                  disabled={!isValid4 || saving}
                >
                  Next
                </Button>
              </div>
            </motion.div>
          ) : null}

          {activeStep === 5 ? (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="rounded-2xl border border-border-gray bg-light-gray/40 p-4">
                <div className="text-sm font-semibold text-navy">Review & Submit</div>
                <div className="mt-1 text-xs text-text-secondary">
                  Check all details and submit your seller application for admin verification.
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-navy">Step 1</div>
                      <div className="mt-2 text-xs text-text-secondary">
                        {step1Values.sellerType === 'asg' ? 'ASG' : 'Individual'} •{' '}
                        {step1Values.displayName}
                      </div>
                      <div className="mt-2 text-xs text-text-secondary">
                        Craft: {step1Values.craftCategory}
                      </div>
                    </div>
                    <Button type="button" variant="ghost" onClick={() => { setOnboardingStep(1); setActiveStep(1) }}>
                      Edit
                    </Button>
                  </div>
                </div>

                <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-navy">Step 2</div>
                      <div className="mt-2 text-xs text-text-secondary">
                        Mobile verified: {step2Values.mobileVerified ? 'Yes' : 'No'}
                      </div>
                      <div className="mt-1 text-xs text-text-secondary">
                        Email verified: {step2Values.emailVerified ? 'Yes' : 'No'}
                      </div>
                    </div>
                    <Button type="button" variant="ghost" onClick={() => { setOnboardingStep(2); setActiveStep(2) }}>
                      Edit
                    </Button>
                  </div>
                </div>

                <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card md:col-span-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-navy">Step 3</div>
                      <div className="mt-2 text-xs text-text-secondary">
                        Shop: {step3Values.shopName} • {step3Values.shopSlug}
                      </div>
                      <div className="mt-2 text-xs text-text-secondary">
                        {step3Values.district}, {step3Values.state} • {step3Values.pincode}
                      </div>
                      <div className="mt-3 flex gap-3">
                        {step3Values.logoBase64 ? (
                          <img
                            src={step3Values.logoBase64}
                            alt="Logo preview"
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                        ) : null}
                        {step3Values.bannerBase64 ? (
                          <img
                            src={step3Values.bannerBase64}
                            alt="Banner preview"
                            className="h-16 flex-1 rounded-xl object-cover"
                          />
                        ) : null}
                      </div>
                    </div>
                    <Button type="button" variant="ghost" onClick={() => { setOnboardingStep(3); setActiveStep(3) }}>
                      Edit
                    </Button>
                  </div>
                </div>

                <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card md:col-span-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-navy">Step 4</div>
                      <div className="mt-2 text-xs text-text-secondary">
                        Bank account ending:{' '}
                        {String(step4Values.bankAccountNumber || '').slice(-4)}
                      </div>
                      <div className="mt-1 text-xs text-text-secondary">
                        IFSC: {String(step4Values.ifscCode || '')}
                      </div>
                      <div className="mt-3 flex gap-3">
                        {aadhaarUploadBase64 ? (
                          <img
                            src={aadhaarUploadBase64}
                            alt="Aadhaar preview"
                            className="h-16 w-24 rounded-xl object-cover"
                          />
                        ) : null}
                        {panUploadBase64 ? (
                          <img
                            src={panUploadBase64}
                            alt="PAN preview"
                            className="h-16 w-24 rounded-xl object-cover"
                          />
                        ) : null}
                      </div>
                    </div>
                    <Button type="button" variant="ghost" onClick={() => { setOnboardingStep(4); setActiveStep(4) }}>
                      Edit
                    </Button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card">
                <div className="text-sm font-semibold text-navy">Final submit</div>
                <div className="mt-1 text-xs text-text-secondary">
                  Once submitted, your seller status becomes <span className="font-semibold">pending_verification</span>.
                </div>
                <div className="mt-4 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={backStep}>
                    Back
                  </Button>
                  <Button type="button" onClick={handleSubmitAll} disabled={saving}>
                    {saving ? 'Submitting...' : 'Submit for verification'}
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

          {saving && !user ? <SkeletonCard className="h-8 w-56" /> : null}
        </motion.section>
      </div>
    </div>
  )
}

