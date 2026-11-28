// Global sound state. Nothing is audible until the visitor turns sound on.
// One AudioContext + analyser; every <video> that may play audio is routed through it
// so typography and meters can react to whatever is actually playing.
import { useSyncExternalStore } from 'react'

type Listener = () => void

let enabled = false
const listeners = new Set<Listener>()
let ctx: AudioContext | null = null
let analyser: AnalyserNode | null = null
const sources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>()
const pending = new Set<HTMLMediaElement>()
const registered = new Set<HTMLMediaElement>()

function emit() {
  listeners.forEach((l) => l())
}

function ensureGraph() {
  if (ctx) return
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    analyser.smoothingTimeConstant = 0.78
    analyser.connect(ctx.destination)
    pending.forEach(connect)
    pending.clear()
  } catch {
    ctx = null
    analyser = null
  }
}

function connect(el: HTMLMediaElement) {
  if (!ctx || !analyser || sources.has(el)) return
  try {
    const src = ctx.createMediaElementSource(el)
    src.connect(analyser)
    sources.set(el, src)
  } catch {
    /* already connected elsewhere or unsupported — plays without analysis */
  }
}

/** Register a media element that is allowed to be audible when sound is on. */
export function registerAudible(el: HTMLMediaElement) {
  registered.add(el)
  el.muted = !enabled
  if (ctx) connect(el)
  else pending.add(el)
  return () => {
    registered.delete(el)
    pending.delete(el)
  }
}

export function setSound(on: boolean) {
  if (on) {
    ensureGraph()
    ctx?.resume().catch(() => {})
  }
  enabled = on
  registered.forEach((el) => (el.muted = !on))
  emit()
}

/** Called from a click: unlock audio for an element (e.g. the film viewer). */
export function unlockFor(el: HTMLMediaElement) {
  ensureGraph()
  ctx?.resume().catch(() => {})
  connect(el)
}

export function getAnalyser() {
  return analyser
}

export function isSoundOn() {
  return enabled
}

export function useSound() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => enabled,
    () => false,
  )
}

const bins = new Uint8Array(256)
/** Returns n band levels 0..1 from the live analyser (zeros when silent). */
export function readBands(n: number, out: Float32Array) {
  if (!analyser) {
    out.fill(0)
    return out
  }
  analyser.getByteFrequencyData(bins)
  // log-spaced, non-overlapping bands across ~ 90Hz..13kHz of the spectrum
  const lo = 2
  const hi = 110 // up to ~10 kHz so the right-hand letters get real energy too
  let prev = lo
  for (let i = 0; i < n; i++) {
    const a = prev
    const b = Math.max(a + 1, Math.floor(lo * Math.pow(hi / lo, (i + 1) / n)))
    prev = b
    let s = 0
    for (let j = a; j < b; j++) s += bins[j]
    out[i] = s / (b - a) / 255
  }
  return out
}

