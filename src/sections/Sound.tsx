import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import media from '../data/media.json'
import { personal, theIdeaShots } from '../content'
import { readBands, unlockFor } from '../lib/sound'
import { tc, useNarrow } from '../lib/env'
import { useOpenFilm } from '../lib/viewer'

const idea = personal.find((f) => f.slug === 'the-idea')!
const data = (media as Record<string, { duration: number; cuts: number[]; peaksHi?: number[] }>)['the-idea']
const DUR = data.duration
const CUTS = theIdeaShots.slice(1, -1)
const shots = theIdeaShots.slice(0, -1).map((s, i) => ({ start: s, end: theIdeaShots[i + 1], i }))

function Spectrum({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const g = c.getContext('2d')!
    const N = 48
    const out = new Float32Array(N)
    const hold = new Float32Array(N)
    let raf = 0
    let idle = 0
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const W = c.clientWidth
      const H = c.clientHeight
      if (c.width !== W * dpr) {
        c.width = W * dpr
        c.height = H * dpr
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      readBands(N, out)
      const bw = W / N
      for (let i = 0; i < N; i++) {
        const v = active ? out[i] : 0
        hold[i] = Math.max(v, hold[i] - 0.012)
        const h = Math.max(1.5, v * H * 0.95)
        g.fillStyle = 'rgba(238,231,221,0.9)'
        g.fillRect(i * bw + 1, H - h, bw - 2, h)
        if (hold[i] > 0.02) {
          g.fillStyle = '#ff5a47'
          g.fillRect(i * bw + 1, H - hold[i] * H * 0.95 - 2, bw - 2, 2)
        }
      }
      idle = active ? 0 : idle + 1
      if (idle < 120) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [active])
  return <canvas ref={ref} className="spectrum" aria-hidden />
}

function Wave({ peaks }: { peaks: number[] }) {
  return (
    <svg viewBox={`0 0 ${peaks.length} 100`} preserveAspectRatio="none" className="cm-wave" aria-hidden>
      <path
        d={
          peaks.map((p, i) => `M${i + 0.5} ${50 - p * 46}V${50 + p * 46}`).join('') // vertical strokes
        }
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export default function Sound() {
  const video = useRef<HTMLVideoElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLSpanElement>(null)
  const tcRef = useRef<HTMLSpanElement>(null)
  const [playing, setPlaying] = useState(false)
  const [near, setNear] = useState(false)
  const [lit, setLit] = useState(-1)
  const open = useOpenFilm()
  // phones: the timeline is zoomed in and swipeable, and follows the playhead while playing
  const zoomed = useNarrow()
  const lanes = useRef<HTMLDivElement>(null)
  const touchedAt = useRef(0)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '60% 0px' })
    if (map.current) io.observe(map.current)
    const out = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) video.current?.pause()
    })
    if (map.current) out.observe(map.current)
    return () => {
      io.disconnect()
      out.disconnect()
    }
  }, [])

  useEffect(() => {
    if (open) video.current?.pause()
  }, [open])

  // playhead: animate while playing, otherwise update on seek
  useEffect(() => {
    const v = video.current
    if (!v) return
    let raf = 0
    let last = -2
    const paint = () => {
      const t = v.currentTime
      if (head.current) head.current.style.left = `${(t / DUR) * 100}%`
      const ln = lanes.current
      if (zoomed && ln && !v.paused && performance.now() - touchedAt.current > 1800) {
        const target = (t / DUR) * (ln.scrollWidth - 34) + 34 - ln.clientWidth * 0.45
        ln.scrollLeft += (target - ln.scrollLeft) * 0.12
      }
      if (tcRef.current) tcRef.current.textContent = tc(t, 30)
      let hit = -1
      CUTS.forEach((c, i) => {
        if (t >= c && t - c < 0.35) hit = i
      })
      if (hit !== last) {
        last = hit
        setLit(hit)
      }
    }
    const loop = () => {
      paint()
      raf = requestAnimationFrame(loop)
    }
    if (playing) raf = requestAnimationFrame(loop)
    v.addEventListener('timeupdate', paint)
    v.addEventListener('seeked', paint)
    return () => {
      cancelAnimationFrame(raf)
      v.removeEventListener('timeupdate', paint)
      v.removeEventListener('seeked', paint)
    }
  }, [playing, zoomed])

  const toggle = useCallback(() => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      unlockFor(v)
      v.muted = false
      v.play().catch(() => {
        v.muted = true
        v.play().catch(() => {})
      })
    } else v.pause()
  }, [])

  const seekFromPointer = (clientX: number) => {
    const v = video.current
    const r = map.current?.querySelector('.cm-marks')?.getBoundingClientRect()
    if (!v || !r) return
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
    v.currentTime = p * DUR
  }

  return (
    <section id="sound" className="sound" aria-labelledby="sound-title">
      <div className="sound-head">
        <h2 id="sound-title" className="sound-title">
          Sound comes first.
        </h2>
        <div className="sound-lede">
          <p>
            I make music, and it changed how I edit. I build the soundtrack and effects alongside the picture, not
            after it: beats the cuts sit on, transitions you hear before you see, a room tone that makes a shot feel
            like two in the morning.
          </p>
          <p>
            Below is <em>The Idea</em> laid out the way it sits on my timeline — picture on top, sound underneath,
            every hard cut marked in red. Press play and watch them land.
          </p>
        </div>
      </div>

      <div className="cutmap" ref={map}>
        <div className="cm-viewer">
          <video
            ref={video}
            src={near ? idea.src : undefined}
            poster={idea.poster}
            playsInline
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onClick={toggle}
            aria-label="The Idea, playing with its timeline"
          />
          <span className="vf" aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="cm-body">
          <div className="cm-transport">
            <button type="button" className="cm-play" onClick={toggle} aria-pressed={playing}>
              {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
              {playing ? 'Pause' : 'Play with sound'}
            </button>
            <span className="tc cm-tc">
              <span ref={tcRef}>00:00:00:00</span> / {tc(DUR, 30)}
            </span>
          </div>

          <div
            ref={lanes}
            className={`cm-lanes ${zoomed ? 'is-zoomed' : ''}`}
            role="slider"
            tabIndex={0}
            aria-label="Position in The Idea"
            aria-valuemin={0}
            aria-valuemax={Math.round(DUR)}
            aria-valuenow={Math.round(video.current?.currentTime ?? 0)}
            onPointerDown={(e) => {
              if (zoomed) return // phones: swipe scrolls the timeline, a tap seeks
              ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
              seekFromPointer(e.clientX)
            }}
            onPointerMove={(e) => !zoomed && e.buttons && seekFromPointer(e.clientX)}
            onClick={(e) => zoomed && seekFromPointer(e.clientX)}
            onTouchStart={() => (touchedAt.current = performance.now())}
            onKeyDown={(e) => {
              const v = video.current
              if (!v) return
              if (e.key === 'ArrowRight') v.currentTime = Math.min(DUR, v.currentTime + 1)
              if (e.key === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 1)
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault()
                toggle()
              }
            }}
            data-cursor="scrub"
            data-cursor-label="Scrub"
          >
            <div className="cm-zoom">
            <div className="cm-lane cm-lane--v">
              <span className="cm-label">V1</span>
              <div className="cm-shots">
                {shots.map((s) => (
                  <span
                    key={s.i}
                    className="cm-shot"
                    style={{ left: `${(s.start / DUR) * 100}%`, width: `${((s.end - s.start) / DUR) * 100}%` }}
                  >
                    <img src={`./media/cutmap/shot-${String(s.i).padStart(2, '0')}.webp`} alt="" loading="lazy" />
                  </span>
                ))}
              </div>
            </div>
            <div className="cm-lane cm-lane--a">
              <span className="cm-label">A1</span>
              <Wave peaks={data.peaksHi ?? []} />
            </div>
            <div className="cm-marks" aria-hidden>
              {CUTS.map((c, i) => (
                <i key={c} className={`cm-cut ${lit === i ? 'is-lit' : ''}`} style={{ left: `${(c / DUR) * 100}%` }} />
              ))}
              <span ref={head} className="cm-head" />
            </div>
            </div>
          </div>

          {zoomed && <p className="cm-hint">Swipe along the timeline. Tap anywhere on it to jump there.</p>}

          <div className="cm-foot">
            <p className="cm-stat">
              12 of its 13 hard cuts land within 85&nbsp;milliseconds of a sound hit.
            </p>
            <p className="cm-note">
              Measured from the film’s own picture and audio. Cuts placed at random would land about 3 times in 13.
            </p>
            <Spectrum active={playing} />
          </div>
        </div>
      </div>
    </section>
  )
}
