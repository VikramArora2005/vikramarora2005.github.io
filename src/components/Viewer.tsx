import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import media from '../data/media.json'
import { allFilms } from '../content'
import { closeFilm, getStartAt, openFilm, useOpenFilm } from '../lib/viewer'
import { unlockFor } from '../lib/sound'
import { lockScroll } from '../lib/scroll'
import { tc } from '../lib/env'

type MediaInfo = { duration: number; cuts: number[]; peaks: number[] }
const info = media as Record<string, MediaInfo>

// The full-screen viewer: the film, its own waveform as the scrub bar, cuts marked.
export default function Viewer() {
  const slug = useOpenFilm()
  const film = allFilms.find((f) => f.slug === slug)
  const dialog = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const prog = useRef<HTMLDivElement>(null)
  const tcRef = useRef<HTMLSpanElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [needsTap, setNeedsTap] = useState(false)

  const idx = allFilms.findIndex((f) => f.slug === slug)
  const meta = film ? info[film.slug] : null

  useEffect(() => {
    lockScroll(!!film)
    if (!film) return
    const v = video.current!
    setNeedsTap(false)
    unlockFor(v)
    v.muted = false
    setMuted(false)
    v.currentTime = getStartAt()
    v.play().catch(() => {
      // no user gesture (e.g. opened from a link): start silently
      v.muted = true
      setMuted(true)
      setNeedsTap(true)
      v.play().catch(() => {})
    })
    const t = setTimeout(() => dialog.current?.querySelector<HTMLElement>('.vw-close')?.focus(), 30)
    return () => clearTimeout(t)
  }, [film])

  useEffect(() => () => lockScroll(false), [])

  // progress paint
  useEffect(() => {
    const v = video.current
    if (!v || !film) return
    let raf = 0
    const paint = () => {
      const d = v.duration || meta?.duration || 1
      const p = v.currentTime / d
      if (prog.current) prog.current.style.clipPath = `inset(0 ${(100 - p * 100).toFixed(2)}% 0 0)`
      if (tcRef.current) tcRef.current.textContent = tc(v.currentTime, film.fps > 30 ? 30 : film.fps)
      raf = requestAnimationFrame(paint)
    }
    raf = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(raf)
  }, [film, meta])

  const toggle = useCallback(() => {
    const v = video.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }, [])

  const toggleMute = useCallback(() => {
    const v = video.current
    if (!v) return
    unlockFor(v)
    v.muted = !v.muted
    setMuted(v.muted)
    setNeedsTap(false)
  }, [])

  const step = useCallback(
    (d: number) => {
      const next = allFilms[(idx + d + allFilms.length) % allFilms.length]
      openFilm(next.slug)
    },
    [idx],
  )

  useEffect(() => {
    if (!film) return
    const onKey = (e: KeyboardEvent) => {
      const v = video.current
      if (!v) return
      const tag = (e.target as HTMLElement)?.tagName
      if (e.key === 'Escape') closeFilm()
      else if (e.key === ' ' && tag !== 'BUTTON') {
        e.preventDefault()
        toggle()
      } else if (e.key === 'ArrowRight' && !(e.target as HTMLElement)?.closest('.vw-scrub')) v.currentTime += 5
      else if (e.key === 'ArrowLeft' && !(e.target as HTMLElement)?.closest('.vw-scrub')) v.currentTime -= 5
      else if (e.key.toLowerCase() === 'm') toggleMute()
      else if (e.key === 'Tab') {
        // keep focus inside the viewer
        const els = dialog.current!.querySelectorAll<HTMLElement>('button, [tabindex="0"], a[href]')
        const first = els[0]
        const last = els[els.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [film, toggle, toggleMute])

  const seek = (clientX: number) => {
    const v = video.current
    const r = bar.current?.getBoundingClientRect()
    if (!v || !r) return
    const d = v.duration || meta?.duration || 1
    v.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * d
  }

  if (!film || !meta) return null
  const wide = film.format === '16:9'
  const dur = meta.duration

  return (
    <div
      ref={dialog}
      className={`viewer ${wide ? 'viewer--wide' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vw-title"
    >
      <div className="vw-top">
        <p className="vw-count tc">
          {String(idx + 1).padStart(2, '0')} / {String(allFilms.length).padStart(2, '0')}
        </p>
        <div className="vw-nav">
          <button type="button" onClick={() => step(-1)} aria-label="Previous film">
            <ChevronLeft size={20} aria-hidden />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next film">
            <ChevronRight size={20} aria-hidden />
          </button>
          <button type="button" className="vw-close" onClick={closeFilm} aria-label="Close viewer">
            <X size={20} aria-hidden /> <span>Close</span>
          </button>
        </div>
      </div>

      <div className="vw-stage" key={film.slug}>
        <div className="vw-screen" onClick={toggle} data-cursor="play" data-cursor-label={playing ? 'Pause' : 'Play'}>
          <video
            ref={video}
            src={film.src}
            poster={film.poster}
            playsInline
            preload="auto"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          />
          {needsTap && (
            <button
              type="button"
              className="vw-tap"
              onClick={(e) => {
                e.stopPropagation()
                toggleMute()
              }}
            >
              <Volume2 size={18} aria-hidden /> Tap for sound
            </button>
          )}
        </div>
        <aside className="vw-info">
          {film.client && <p className="vw-client">{film.client}</p>}
          <h2 id="vw-title" className="vw-title">
            {film.title}
          </h2>
          <p className="vw-kind">{film.kind}</p>
          <p className="vw-blurb">{film.blurb}</p>
          <dl className="vw-specs">
            <div>
              <dt>Role</dt>
              <dd>{film.role}</dd>
            </div>
            <div>
              <dt>Runtime</dt>
              <dd className="tc">{film.runtime}</dd>
            </div>
            <div>
              <dt>Frame</dt>
              <dd className="tc">
                {film.format}, {film.fps} fps
              </dd>
            </div>
          </dl>
          {film.credit && <p className="vw-credit">{film.credit}</p>}
        </aside>
      </div>

      <div className="vw-transport">
        <button type="button" className="vw-btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}
        </button>
        <span className="tc vw-tc">
          <span ref={tcRef}>00:00:00:00</span>
        </span>
        <div
          ref={bar}
          className="vw-scrub"
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(dur)}
          aria-valuetext="Use left and right arrows to move one second"
          onPointerDown={(e) => {
            ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
            seek(e.clientX)
          }}
          onPointerMove={(e) => e.buttons && seek(e.clientX)}
          onKeyDown={(e) => {
            const v = video.current
            if (!v) return
            if (e.key === 'ArrowRight') v.currentTime += 1
            if (e.key === 'ArrowLeft') v.currentTime -= 1
          }}
          data-cursor="scrub"
          data-cursor-label="Scrub"
        >
          <svg viewBox={`0 0 ${meta.peaks.length} 100`} preserveAspectRatio="none" aria-hidden>
            <path d={meta.peaks.map((p, i) => `M${i + 0.5} ${50 - p * 44}V${50 + p * 44}`).join('')} />
          </svg>
          <div ref={prog} className="vw-prog">
            <svg viewBox={`0 0 ${meta.peaks.length} 100`} preserveAspectRatio="none" aria-hidden>
              <path d={meta.peaks.map((p, i) => `M${i + 0.5} ${50 - p * 44}V${50 + p * 44}`).join('')} />
            </svg>
          </div>
          {meta.cuts.map((c) => (
            <i key={c} className="vw-cut" style={{ left: `${(c / dur) * 100}%` }} />
          ))}
        </div>
        <span className="tc vw-dur">{tc(dur, film.fps > 30 ? 30 : film.fps)}</span>
        <button type="button" className="vw-btn" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
          {muted ? <VolumeX size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}
        </button>
      </div>
    </div>
  )
}
