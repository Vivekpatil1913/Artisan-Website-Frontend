import { useEffect, useRef, useState } from 'react'

export function useInViewCounter(target, { duration = 1800, enabled = true } = {}) {
  const ref = useRef(null)
  const [count, setCount] = useState(0)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) setStarted(true)
      },
      { threshold: 0.25 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, started])

  useEffect(() => {
    if (!started) return
    let frame
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setCount(Math.floor(target * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
      else setCount(target)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [started, target, duration])

  return { ref, count, started }
}

export function formatStat(value, suffix) {
  if (suffix === '%') return `${value}${suffix}`
  if (value >= 1000) return `${Math.round(value / 1000)}K${suffix}`
  return `${value}${suffix}`
}
