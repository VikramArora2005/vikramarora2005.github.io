import { useEffect, useRef } from 'react'
import { useFinePointer, useReducedMotion } from '../lib/env'

// A small reticle that grows into a labelled lens over films and controls.
// Only on fine pointers; touch devices keep the native behaviour.
export default function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const dot = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!fine) return
    document.documentElement.classList.add('has-cursor')
    let x = -100,
      y = -100,
      lx = -100,
      ly = -100,
      raf = 0,
      mode = ''
    const resolve = (target: Element | null) => {
      const el = target as HTMLElement | null
      const t = el?.closest?.('[data-cursor]') as HTMLElement | null
      const next = t?.dataset.cursor || (el?.closest?.('a,button,[role="button"],input,label') ? 'link' : '')
      if (next !== mode) {
        mode = next
        lens.current!.dataset.mode = mode
        dot.current!.dataset.mode = mode
      }
      if (label.current) label.current.textContent = t?.dataset.cursorLabel || ''
    }
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      resolve(e.target as Element)
    }
    // content moves under a still pointer while scrolling: re-check what's under it
    let pending = 0
    const onScroll = () => {
      if (pending || x < 0) return
      pending = requestAnimationFrame(() => {
        pending = 0
        resolve(document.elementFromPoint(x, y))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    const leave = () => {
      x = y = -100
    }
    const loop = () => {
      const k = reduced ? 1 : 0.2
      lx += (x - lx) * k
      ly += (y - ly) * k
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
      if (lens.current) lens.current.style.transform = `translate3d(${lx}px, ${ly}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(loop)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [fine, reduced])

  if (!fine) return null
  return (
    <div aria-hidden className="cursor-layer">
      <div ref={lens} className="cursor-lens">
        <span ref={label} className="cursor-label" />
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  )
}
