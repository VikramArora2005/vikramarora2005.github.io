import { useEffect, useRef, useState } from 'react'
import { scrollToEl, lockScroll } from '../lib/scroll'
import { tc, useDesktop } from '../lib/env'
import SoundToggle from './SoundToggle'

export const sections = [
  { id: 'top', label: 'Opening' },
  { id: 'films', label: 'Films' },
  { id: 'approach', label: 'How I cut' },
  { id: 'sound', label: 'Sound' },
  { id: 'for-others', label: 'Work for others' },
  { id: 'tools', label: 'Tools' },
  { id: 'beyond', label: 'Beyond the frame' },
  { id: 'contact', label: 'Contact' },
]

function useActiveSection(onProgress?: (p: number) => void) {
  const [active, setActive] = useState(0)
  const [spans, setSpans] = useState<number[]>([])
  useEffect(() => {
    let raf = 0
    const measure = () => {
      const total = document.documentElement.scrollHeight
      const tops = sections.map((s) => document.getElementById(s.id)?.offsetTop ?? 0)
      setSpans(tops.map((t, i) => ((tops[i + 1] ?? total) - t) / total))
    }
    const update = () => {
      raf = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      onProgress?.(max > 0 ? y / max : 0)
      const mid = y + window.innerHeight * 0.45
      let idx = 0
      sections.forEach((s, i) => {
        const el = document.getElementById(s.id)
        if (el && el.offsetTop <= mid) idx = i
      })
      setActive(idx)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const ro = new ResizeObserver(() => {
      measure()
      onScroll()
    })
    ro.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    measure()
    update()
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  return { active, spans }
}

function go(id: string) {
  scrollToEl(`#${id}`)
}

export function TopBar() {
  const { active } = useActiveSection()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const [clock, setClock] = useState('')

  useEffect(() => {
    const fmt = () =>
      setClock(
        new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()),
      )
    fmt()
    const id = setInterval(fmt, 20000)
    return () => clearInterval(id)
  }, [])

  // the mobile timeline bar opens the menu
  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener('va:menu', onOpen)
    return () => window.removeEventListener('va:menu', onOpen)
  }, [])

  useEffect(() => {
    lockScroll(open)
    if (!open) return
    const first = menuRef.current?.querySelector<HTMLElement>('a')
    first?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className="topbar">
        <a
          href="#top"
          className="topbar-name"
          onClick={(e) => {
            e.preventDefault()
            go('top')
          }}
        >
          Vikram Arora
        </a>
        <p className="topbar-scene">
          <span className="tc">Sc {String(active + 1).padStart(2, '0')}</span> {sections[active].label}
        </p>
        <div className="topbar-right">
          <span className="topbar-clock tc" title="Local time in India">
            IST {clock}
          </span>
          <SoundToggle />
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>
      <div id="menu" ref={menuRef} className={`menu ${open ? 'is-open' : ''}`} hidden={!open}>
        <nav aria-label="Sections">
          {sections.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={(e) => {
                e.preventDefault()
                setOpen(false)
                setTimeout(() => go(s.id), 60)
              }}
            >
              <span className="tc">{String(i + 1).padStart(2, '0')}</span>
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  )
}

export function TimelineNav() {
  const head = useRef<HTMLSpanElement>(null)
  const pct = useRef<HTMLDivElement>(null)
  const desktop = useDesktop()
  const { active, spans } = useActiveSection((p) => {
    if (head.current) head.current.style.left = `${p * 100}%`
    if (pct.current) pct.current.textContent = `V1 ${String(Math.round(p * 100)).padStart(3, '0')}`
  })
  const clock = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const t0 = performance.now()
    const id = setInterval(() => {
      if (clock.current) clock.current.textContent = tc((performance.now() - t0) / 1000, 24)
    }, 1000 / 12)
    return () => clearInterval(id)
  }, [])
  return (
    <nav className="timeline" aria-label="Page timeline">
      <div className="timeline-tc tc" aria-hidden>
        <i className="rec" /> <span ref={clock}>00:00:00:00</span>
      </div>
      <div className="timeline-track">
        <ol aria-hidden={desktop ? undefined : true}>
          {sections.map((s, i) => (
            <li key={s.id} style={{ flexGrow: Math.max(spans[i] ?? 1, 0.04) }}>
              <button
                type="button"
                className={i === active ? 'is-active' : ''}
                aria-current={i === active ? 'true' : undefined}
                tabIndex={desktop ? 0 : -1}
                onClick={() => go(s.id)}
              >
                {s.label}
              </button>
            </li>
          ))}
        </ol>
        <span ref={head} className="playhead" aria-hidden />
      </div>
      <div ref={pct} className="timeline-tc tc timeline-pct" aria-hidden>
        V1 000
      </div>
      {/* phones: the current scene doubles as the menu button */}
      <button type="button" className="timeline-now" onClick={() => window.dispatchEvent(new Event('va:menu'))}>
        <span className="tc">Sc {String(active + 1).padStart(2, '0')}</span> {sections[active].label}
      </button>
    </nav>
  )
}
