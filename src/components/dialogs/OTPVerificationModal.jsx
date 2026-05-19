import { AnimatePresence, motion } from 'framer-motion'
import { VerificationCard } from '../ui/VerificationCard'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export function OTPVerificationModal({
  open,
  channelLabel,
  maskedContact,
  otpSent,
  otpVerified,
  verificationLoading,
  resendCooldownUntil,
  resendLoading,
  onVerify,
  onResend,
  onChangeNumber,
  onContinueAfterSuccess,
}) {
  const [otpValue, setOtpValue] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [didAutoVerify, setDidAutoVerify] = useState(false)

  const handleVerify = async () => {
    setErrorMessage('')
    try {
      const res = await onVerify(otpValue)
      if (res?.verified) {
        // success transition handled by otpVerified prop
        return
      }
      const msg = res?.message || 'Invalid verification code'
      setErrorMessage(msg === 'Invalid verification code' ? 'Invalid verification code' : msg)
      setDidAutoVerify(false)
    } catch {
      toast.error('Verification failed. Please try again.')
      setErrorMessage('Invalid verification code')
      setDidAutoVerify(false)
    }
  }

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOtpValue('')
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErrorMessage('')
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDidAutoVerify(false)
    }
  }, [open])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDidAutoVerify(false)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOtpValue('')
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setErrorMessage('')
  }, [channelLabel, otpSent])

  useEffect(() => {
    if (!open) return
    if (!otpSent) return
    if (otpVerified) return
    if (verificationLoading) return
    if (didAutoVerify) return
    if (String(otpValue).length !== 6) return

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDidAutoVerify(true)
    void handleVerify()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otpValue, otpSent, otpVerified, verificationLoading, open, didAutoVerify])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.98, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.98, y: 10 }}
            transition={{ duration: 0.2 }}
          >
            <VerificationCard
              channelLabel={channelLabel}
              maskedContact={maskedContact}
              otpSent={otpSent}
              otpVerified={otpVerified}
              verificationLoading={verificationLoading}
              resendCooldownUntil={resendCooldownUntil}
              resendLoading={resendLoading}
              otpValue={otpValue}
              setOtpValue={setOtpValue}
              errorMessage={errorMessage}
              onVerify={(val) => {
                setOtpValue(val)
                return onVerify(val)
              }}
              onResend={async () => {
                setErrorMessage('')
                await onResend()
              }}
              onChangeNumber={onChangeNumber}
              onContinueAfterSuccess={onContinueAfterSuccess}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

