import { useEffect, useRef } from 'react'
import { readBands, setSound, useSound } from '../lib/sound'
import { scrollToEl } from '../lib/scroll'

export function Meter({ bars = 4, className = '' }: { bars?: number; className?: string }) {
  const on = useSound()
  const wrap = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const spans = Array.from(wrap.current?.children ?? []) as HTMLElement[]
    if (!on) {
      spans.forEach((s) => (s.style.transform = 'scaleY(0.18)'))
      return
    }
    const out = new Float32Array(bars)
    let raf = 0
    const tick = () => {
      readBands(bars, out)
      spans.forEach((s, i) => (s.style.transform = `scaleY(${Math.max(0.12, Math.min(1, out[i] * 1.35))})`))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on, bars])
  return (
    <span ref={wrap} aria-hidden className={`meter ${className}`}>
      {Array.from({ length: bars }, (_, i) => (
        <span key={i} />
      ))}
    </span>
  )
}

export default function SoundToggle({ variant = 'bar' }: { variant?: 'bar' | 'hero' }) {
  const on = useSound()
  return (
    <button
      type="button"
      className={`sound-toggle sound-toggle--${variant}`}
      aria-pressed={on}
      onClick={() => {
        setSound(!on)
        // phones: this button sits below the name — bring the name back into view to see it listen
        if (!on && variant === 'hero' && window.innerWidth < 1024 && window.scrollY > 40) scrollToEl('#top')
      }}
      data-cursor="link"
    >
      <Meter />
      <span>{on ? 'Sound on' : variant === 'hero' ? 'Turn sound on' : 'Sound off'}</span>
    </button>
  )
}
