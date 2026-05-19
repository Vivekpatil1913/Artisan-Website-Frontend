import { useEffect, useMemo, useRef } from 'react'
import clsx from 'clsx'
import { adminUi } from './adminStyles'

export function AdminOtpInput({ value, onChange, length = 6, disabled = false, className }) {
  const inputsRef = useRef([])
  const digits = useMemo(() => normalizeToDigits(value, length), [value, length])

  useEffect(() => {
    inputsRef.current = inputsRef.current.slice(0, length)
  }, [length])

  const setDigitAt = (idx, nextDigit) => {
    const next = [...digits]
    next[idx] = nextDigit
    onChange(next.join(''))
  }

  const focus = (idx) => {
    const el = inputsRef.current[idx]
    if (el) el.focus()
  }

  return (
    <div className={clsx('flex flex-wrap justify-center gap-2', className)}>
      {digits.map((d, idx) => (
        <input
          key={idx}
          ref={(el) => (inputsRef.current[idx] = el)}
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          pattern="[0-9]*"
          maxLength={1}
          disabled={disabled}
          value={d}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const nextDigit = (e.target.value || '').replace(/\D/g, '').slice(-1)
            setDigitAt(idx, nextDigit)
            if (nextDigit && idx < length - 1) focus(idx + 1)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
              focus(idx - 1)
              return
            }
            if (e.key === 'ArrowLeft' && idx > 0) focus(idx - 1)
            if (e.key === 'ArrowRight' && idx < length - 1) focus(idx + 1)
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text') || ''
            const onlyDigits = text.replace(/\D/g, '').slice(0, length)
            if (!onlyDigits) return
            e.preventDefault()
            onChange(onlyDigits.padEnd(length, ''))
            const nextFocus = Math.min(onlyDigits.length, length - 1)
            focus(nextFocus)
          }}
          className={clsx(
            'h-14 w-14 rounded-xl bg-white text-center text-lg font-semibold text-admin-primary',
            'ring-1 ring-admin-border shadow-sm',
            'focus:ring-2 focus:ring-admin-gold focus:outline-none',
            adminUi.transition,
            disabled ? 'opacity-60' : 'hover:ring-admin-primary/25',
          )}
          aria-label={`OTP digit ${idx + 1}`}
        />
      ))}
    </div>
  )
}

function normalizeToDigits(value, length) {
  const clean = String(value || '').replace(/\D/g, '').slice(0, length)
  const out = clean.split('')
  while (out.length < length) out.push('')
  return out
}

