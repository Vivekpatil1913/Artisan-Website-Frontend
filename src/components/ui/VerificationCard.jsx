import { motion } from 'framer-motion'
import { ShieldCheck, Loader2 } from 'lucide-react'
import { OTPInput } from '../forms/OTPInput'
import { ResendTimer } from './ResendTimer'
import { VerificationSuccess } from './VerificationSuccess'

export function VerificationCard({
  channelLabel,
  maskedContact,
  otpSent,
  otpVerified,
  verificationLoading,
  resendCooldownUntil,
  resendLoading,
  otpValue,
  setOtpValue,
  errorMessage,
  onVerify,
  onResend,
  onChangeNumber,
  onContinueAfterSuccess,
}) {
  const errorShake = Boolean(errorMessage)

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.99 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-[480px] rounded-[24px] bg-card-white p-6 shadow-card"
      style={{ backgroundColor: '#FFFFFF' }}
    >
      {otpVerified ? (
        <VerificationSuccess onContinue={onContinueAfterSuccess} />
      ) : (
        <motion.div
          animate={errorShake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
          transition={{ duration: 0.35 }}
          className="space-y-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <motion.div
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/10"
                animate={{
                  rotate: otpSent ? [0, -8, 0] : [0, 0, 0],
                }}
                transition={{ duration: 0.6, repeat: otpSent ? Infinity : 0 }}
              >
                <ShieldCheck className="text-gold" size={26} />
              </motion.div>
              <h2 className="mt-3 font-heading text-xl font-bold text-navy">
                Verify your {channelLabel}
              </h2>
              <p className="mt-1 text-xs text-text-secondary">
                We sent a 6-digit verification code to{' '}
                <span className="font-semibold text-text-dark">
                  {maskedContact}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={onChangeNumber}
              className="shrink-0 rounded-xl border border-border-gray bg-white px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-light-gray"
            >
              Change
            </button>
          </div>

          <div className="rounded-2xl border border-border-gray bg-cream/40 p-4">
            <OTPInput
              value={otpValue}
              onChange={(v) => setOtpValue(v)}
              disabled={!otpSent || Boolean(verificationLoading)}
              autoFocus
              error={errorShake}
            />

            <div className="mt-3">
              {errorMessage ? (
                <div
                  className="text-xs font-semibold text-error"
                  role="alert"
                  aria-live="polite"
                >
                  {errorMessage}
                </div>
              ) : (
                <div className="text-xs text-text-muted">
                  Tip: For development, OTP is <span className="font-semibold text-text-dark">123456</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <ResendTimer
              cooldownUntil={resendCooldownUntil}
              onResend={onResend}
              loading={resendLoading}
            />

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onVerify(otpValue)}
                disabled={
                  !otpSent ||
                  otpValue.length !== 6 ||
                  Boolean(verificationLoading)
                }
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-white transition hover:bg-navy-dark disabled:opacity-60"
                aria-label="Verify OTP"
              >
                {verificationLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Verifying…
                  </>
                ) : (
                  'Verify Code'
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

