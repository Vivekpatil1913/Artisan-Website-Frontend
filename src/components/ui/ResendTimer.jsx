import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

export function ResendTimer({
  cooldownUntil,
  resendMs = 30000,
  onResend,
  loading,
}) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const remainingMs = useMemo(
    () => Math.max(0, (cooldownUntil || 0) - now),
    [cooldownUntil, now],
  )
  const remainingSec = Math.ceil(remainingMs / 1000)
  const disabled = loading || remainingMs > 0

  const radius = 18
  const circumference = 2 * Math.PI * radius
  const progress = clamp(1 - remainingMs / resendMs, 0, 1)
  const dashOffset = circumference * (1 - progress)

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
          <circle
            cx="22"
            cy="22"
            r={radius}
            stroke="rgba(209, 139, 31, 0.18)"
            strokeWidth="5"
            fill="none"
          />
          <motion.circle
            cx="22"
            cy="22"
            r={radius}
            stroke="#D18B1F"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 22 22)"
          />
        </svg>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-text-secondary">
            Resend code
          </div>
          <div className="text-xs text-text-muted">
            {remainingMs > 0 ? `Available in ${remainingSec}s` : 'You can resend'}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onResend}
        className="flex h-10 items-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-white transition hover:bg-navy-dark disabled:opacity-60"
        aria-label="Resend verification code"
      >
        <RotateCcw size={16} />
        {loading ? 'Resending...' : remainingMs > 0 ? 'Please wait' : 'Resend Code'}
      </button>
    </div>
  )
}

