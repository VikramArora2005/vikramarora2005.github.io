import { useSyncExternalStore } from 'react'

function mq(query: string) {
  const subscribe = (cb: () => void) => {
    const m = window.matchMedia(query)
    m.addEventListener('change', cb)
    return () => m.removeEventListener('change', cb)
  }
  const get = () => window.matchMedia(query).matches
  return { subscribe, get }
}

const reduced = mq('(prefers-reduced-motion: reduce)')
const finePointer = mq('(hover: hover) and (pointer: fine)')
const desktop = mq('(min-width: 1024px)')

export const useReducedMotion = () => useSyncExternalStore(reduced.subscribe, reduced.get, () => false)
export const useFinePointer = () => useSyncExternalStore(finePointer.subscribe, finePointer.get, () => false)
export const useDesktop = () => useSyncExternalStore(desktop.subscribe, desktop.get, () => true)

export const prefersReduced = () => reduced.get()
export const isDesktop = () => desktop.get()
export const isFine = () => finePointer.get()

/** Timecode HH:MM:SS:FF */
export function tc(seconds: number, fps = 24) {
  const s = Math.max(0, seconds)
  const h = Math.floor(s / 3600)
  const mi = Math.floor((s % 3600) / 60)
  const se = Math.floor(s % 60)
  const f = Math.floor((s % 1) * fps)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(h)}:${p(mi)}:${p(se)}:${p(f)}`
}

export function safeSession(key: string, value?: string) {
  try {
    if (value === undefined) return window.sessionStorage.getItem(key)
    window.sessionStorage.setItem(key, value)
  } catch {
    /* storage unavailable in sandboxed frames */
  }
  return null
}
