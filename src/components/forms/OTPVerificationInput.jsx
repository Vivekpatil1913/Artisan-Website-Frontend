import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, RefreshCw } from 'lucide-react'
import { Button } from '../ui/Button'
import { SkeletonCard } from '../feedback/SkeletonCard'

export function OTPVerificationInput({
  channelLabel,
  onVerifiedChange,
  verifyOtp,
  resendMs = 30000,
  disabled,
  initialVerified = false,
}) {
  const channelKey = String(channelLabel || 'channel')
    .toLowerCase()
    .replace(/\s+/g, '-')
  const [otp, setOtp] = useState('')
  const [sent, setSent] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [sentAt, setSentAt] = useState(null)
  const [error, setError] = useState('')
  const [verified, setVerified] = useState(initialVerified)

  useEffect(() => {
    if (verified) onVerifiedChange?.(true)
  }, [verified, onVerifiedChange])

  useEffect(() => {
    setVerified(Boolean(initialVerified))
  }, [initialVerified])

  const [remainingSec, setRemainingSec] = useState(0)

  useEffect(() => {
    if (!sentAt) {
      setRemainingSec(0)
      return
    }
    const update = () => {
      const elapsed = Date.now() - sentAt
      const remainMs = Math.max(0, resendMs - elapsed)
      setRemainingSec(Math.ceil(remainMs / 1000))
    }
    update()
    const t = setInterval(update, 1000)
    return () => clearInterval(t)
  }, [sentAt, resendMs])

  const canResend = !sent || remainingSec === 0

  const handleSendOtp = async () => {
    setError('')
    setSent(true)
    setSentAt(Date.now())
    // Mock: no real OTP send; UI simulates availability.
  }

  const handleVerify = async () => {
    if (disabled) return
    setError('')
    setVerifying(true)
    try {
      const res = await verifyOtp({ channel: channelLabel, otp })
      if (!res?.data?.verified) {
        setError(res?.data?.message || 'OTP verification failed')
        setVerified(false)
      } else {
        setVerified(true)
      }
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-navy">{channelLabel} verification</div>
          <div className="mt-1 text-xs text-text-secondary">
            Enter OTP to verify your {channelLabel.toLowerCase()}.
          </div>
        </div>
        {verified ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <CheckCircle2 className="text-success" size={22} />
          </motion.div>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <div className="flex gap-2">
          <input
            id={`${channelKey}-otp`}
            name={`${channelKey}Otp`}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
            className="w-full rounded-lg border border-border-gray px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gold"
            inputMode="numeric"
            aria-label={`OTP input for ${channelLabel}`}
            placeholder="Enter 6-digit OTP"
            disabled={!sent || verified || disabled}
          />
          <Button
            type="button"
            variant="ghost"
            onClick={handleSendOtp}
              disabled={disabled || (sent && !canResend)}
            title={
              sent && !canResend ? `Resend in ${remainingSec}s` : 'Send OTP'
            }
            className="shrink-0"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw size={16} />
                {sent ? 'Resend' : 'Send OTP'}
            </span>
          </Button>
        </div>

          {!sent && !verified ? (
            <div className="text-xs text-text-secondary">
              Click <span className="font-semibold">Send OTP</span> to receive a one-time password.
            </div>
          ) : null}

          {sent && !verified ? (
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-text-secondary">
              {canResend ? 'You can resend OTP anytime.' : `Resend available in ${remainingSec}s`}
            </div>
            <button
              type="button"
              onClick={handleVerify}
              className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-dark disabled:opacity-60"
              disabled={verifying || otp.length !== 6}
              aria-label={`Verify OTP for ${channelLabel}`}
            >
              {verifying ? 'Verifying...' : 'Verify'}
            </button>
          </div>
        ) : null}

        {verifying ? <SkeletonCard className="h-12" /> : null}

        {error ? <div className="text-xs text-error">{error}</div> : null}

        <div className="text-xs text-text-muted">
          Demo OTP: <span className="font-semibold text-text-dark">123456</span>
        </div>
      </div>
    </div>
  )
}

