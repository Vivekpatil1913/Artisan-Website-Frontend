import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'

export function OTPInput({
  value,
  onChange,
  length = 6,
  disabled,
  autoFocus = false,
  error = false,
}) {
  const digits = useMemo(() => {
    const arr = new Array(length).fill('')
    const v = String(value || '').replace(/[^0-9]/g, '').slice(0, length)
    for (let i = 0; i < v.length; i++) arr[i] = v[i]
    return arr
  }, [value, length])

  const refs = useRef([])
  const [lastFilledIndex, setLastFilledIndex] = useState(0)

  useEffect(() => {
    if (!autoFocus) return
    refs.current[0]?.focus?.()
  }, [autoFocus])

  const focusAt = (idx) => {
    const el = refs.current[idx]
    if (el) el.focus()
  }

  const updateAt = (idx, nextChar) => {
    const arr = [...digits]
    arr[idx] = nextChar
    const cleaned = arr.filter(Boolean).join('').slice(0, length)
    onChange?.(cleaned)
  }

  const handleChange = (idx, raw) => {
    if (disabled) return
    const onlyDigits = String(raw || '').replace(/[^0-9]/g, '')
    if (!onlyDigits) {
      updateAt(idx, '')
      return
    }

    const nextChar = onlyDigits.slice(-1)
    const arr = [...digits]
    arr[idx] = nextChar
    const cleaned = arr.filter(Boolean).join('').slice(0, length)
    onChange?.(cleaned)
    setLastFilledIndex(idx)

    if (idx < length - 1) focusAt(idx + 1)
  }

  const handleKeyDown = (idx, e) => {
    if (disabled) return
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (digits[idx]) {
        updateAt(idx, '')
        return
      }
      if (idx > 0) {
        updateAt(idx - 1, '')
        focusAt(idx - 1)
      }
      return
    }

    if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault()
      focusAt(idx - 1)
      return
    }

    if (e.key === 'ArrowRight' && idx < length - 1) {
      e.preventDefault()
      focusAt(idx + 1)
      return
    }
  }

  const handlePaste = (idx, e) => {
    if (disabled) return
    e.preventDefault()
    const text = e.clipboardData?.getData('text') || ''
    const onlyDigits = String(text).replace(/[^0-9]/g, '').slice(0, length)
    if (!onlyDigits) return

    const arr = new Array(length).fill('')
    for (let i = 0; i < onlyDigits.length; i++) {
      arr[i] = onlyDigits[i]
    }
    const cleaned = arr.filter(Boolean).join('').slice(0, length)
    onChange?.(cleaned)
    const nextFocus = Math.min(onlyDigits.length, length - 1)
    focusAt(nextFocus)
  }

  const isComplete = String(value || '').length === length

  return (
    <motion.div
      animate={
        error
          ? { x: [0, -6, 6, -4, 4, 0] }
          : isComplete
            ? { scale: 1.02 }
            : {}
      }
      transition={{ duration: 0.35 }}
      className="flex items-center justify-between gap-2"
    >
      {new Array(length).fill(0).map((_, idx) => (
        <input
          key={idx}
          id={`otp-digit-${idx + 1}`}
          name={`otpDigit${idx + 1}`}
          ref={(el) => {
            refs.current[idx] = el
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          aria-label={`OTP digit ${idx + 1}`}
          value={digits[idx]}
          disabled={disabled}
          maxLength={1}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={(e) => handlePaste(idx, e)}
          className={[
            'h-14 w-16 rounded-2xl border bg-cream text-center text-2xl font-bold text-navy',
            'transition-colors outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold',
            digits[idx] ? 'border-gold' : 'border-border-gray',
          ].join(' ')}
          style={{
            transform: lastFilledIndex === idx ? 'scale(1.03)' : 'scale(1)',
          }}
        />
      ))}
    </motion.div>
  )
}

