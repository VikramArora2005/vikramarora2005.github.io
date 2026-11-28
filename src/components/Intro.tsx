import { useEffect, useRef, useState } from 'react'
import { prefersReduced, safeSession, tc } from '../lib/env'

// The slate. Doubles as the loader: it runs while fonts and the first frame load,
// claps, and hard-cuts to the opening. Skippable; shown once per session.
export default function Intro({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<'roll' | 'clap' | 'gone'>(() =>
    prefersReduced() || safeSession('va-slate') ? 'gone' : 'roll',
  )
  const tcRef = useRef<HTMLSpanElement>(null)
  const doneRef = useRef(false)

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    safeSession('va-slate', '1')
    setPhase('gone')
    onDone()
  }

  useEffect(() => {
    if (phase === 'gone') {
      if (!doneRef.current) {
        doneRef.current = true
        onDone()
      }
      return
    }
    const t0 = performance.now()
    let raf = 0
    const tick = () => {
      if (tcRef.current) tcRef.current.textContent = tc((performance.now() - t0) / 1000, 24)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((res) => {
        const img = new Image()
        img.onload = img.onerror = () => res()
        img.src = './media/poster/create-a-feeling.webp'
      }),
    ])
    const min = new Promise((r) => setTimeout(r, 1150))
    const max = new Promise((r) => setTimeout(r, 2600))
    let clapTimer = 0
    Promise.race([Promise.all([ready, min]), max]).then(() => {
      setPhase('clap')
      clapTimer = window.setTimeout(finish, 420)
    })
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Tab') return
      finish()
    }
    window.addEventListener('keydown', skip)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(clapTimer)
      window.removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (phase === 'gone') return null

  const d = new Date()
  const date = `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getFullYear()).slice(2)}`

  return (
    <div className={`slate slate--${phase}`} role="dialog" aria-label="Intro" onClick={finish}>
      <div className="slate-board">
        <div className="slate-stick" aria-hidden>
          <span />
        </div>
        <div className="slate-base" aria-hidden>
          <span />
        </div>
        <dl className="slate-grid">
          <div className="slate-prod">
            <dt>Production</dt>
            <dd>Vikram Arora</dd>
          </div>
          <div>
            <dt>Roll</dt>
            <dd>A001</dd>
          </div>
          <div>
            <dt>Scene</dt>
            <dd>1</dd>
          </div>
          <div>
            <dt>Take</dt>
            <dd>1</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{date}</dd>
          </div>
          <div className="slate-tc">
            <dt>Timecode</dt>
            <dd className="tc">
              <span ref={tcRef}>00:00:00:00</span>
            </dd>
          </div>
        </dl>
      </div>
      <button type="button" className="slate-skip" onClick={finish} autoFocus>
        Skip intro
      </button>
    </div>
  )
}
