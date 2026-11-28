import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { clientWork, elsewhere } from '../content'
import { openFilm } from '../lib/viewer'
import { useFinePointer, useReducedMotion, useTouch, saveData } from '../lib/env'

// Light section: the briefs. Rows sit on the ruled lines of a notebook page.
export default function Clients() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const [hover, setHover] = useState<number | null>(null)
  const float = useRef<HTMLDivElement>(null)
  const vids = useRef<(HTMLVideoElement | null)[]>([])
  // touch screens: the row crossing the middle of the screen plays its preview in place
  const touch = useTouch()
  const [live, setLive] = useState<number | null>(null)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!touch || fine || reduced || saveData()) return
    const rows = Array.from(list.current?.querySelectorAll<HTMLElement>('[data-row]') ?? [])
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setLive(Number((e.target as HTMLElement).dataset.row))
        })
      },
      { rootMargin: '-42% 0px -42% 0px' },
    )
    rows.forEach((r) => io.observe(r))
    return () => io.disconnect()
  }, [touch, fine, reduced])

  // floating preview follows the pointer with a little lag
  useEffect(() => {
    if (!fine) return
    let x = 0,
      y = 0,
      fx = 0,
      fy = 0,
      raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
    }
    const loop = () => {
      const k = reduced ? 1 : 0.14
      fx += (x - fx) * k
      fy += (y - fy) * k
      if (float.current) float.current.style.transform = `translate3d(${fx}px, ${fy}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [fine, reduced])

  useEffect(() => {
    vids.current.forEach((v, i) => {
      if (!v) return
      if (i === hover) {
        if (!v.src) v.src = v.dataset.src!
        v.currentTime = 0
        v.play().catch(() => {})
      } else v.pause()
    })
  }, [hover])

  return (
    <section id="for-others" className="clients" aria-labelledby="clients-title">
      <header className="clients-head">
        <h2 id="clients-title" className="section-title">
          Work for others
        </h2>
        <p>
          Most of my clients find me on Instagram — small brands and social media agencies. The brief is theirs; the
          rhythm is what I bring.
        </p>
      </header>

      <ul ref={list} className={`clients-list ${touch ? 'is-touch' : ''}`} onPointerLeave={() => setHover(null)}>
        {clientWork.map((f, i) => (
          <li key={f.slug} data-row={i}>
            <button
              type="button"
              className={`client-row ${live === i ? 'is-live' : ''}`}
              onClick={() => openFilm(f.slug)}
              onPointerEnter={() => fine && setHover(i)}
              onFocus={() => fine && setHover(i)}
              onBlur={() => setHover(null)}
              data-cursor="play"
              data-cursor-label="Play"
              aria-label={`Play ${f.client}: ${f.title}`}
            >
              <span className={`client-thumb ${f.format === '16:9' ? 'is-wide' : ''}`} aria-hidden>
                <img src={f.poster} alt="" loading="lazy" />
                {live === i && <video src={f.hover} poster={f.poster} muted loop playsInline autoPlay preload="auto" />}
              </span>
              <span className="client-name">{f.client}</span>
              <span className="client-title">{f.title}</span>
              <span className="client-role">{f.role}</span>
              <span className="client-spec tc">
                {f.format} <b>{f.runtime}</b>
              </span>
            </button>
          </li>
        ))}
        <li>
          <a className="client-row client-row--ext" href={elsewhere.href} target="_blank" rel="noreferrer" data-cursor="link">
            <span className="client-thumb client-thumb--ext" aria-hidden>
              <ArrowUpRight size={20} />
            </span>
            <span className="client-name">{elsewhere.title}</span>
            <span className="client-title">{elsewhere.kind}</span>
            <span className="client-role">Watch on Google Drive</span>
            <span className="client-spec tc">
              <ArrowUpRight size={16} aria-label="Opens in a new tab" />
            </span>
          </a>
        </li>
      </ul>

      {fine && (
        <div ref={float} className={`client-float ${hover !== null ? 'is-on' : ''}`} aria-hidden>
          {clientWork.map((f, i) => (
            <video
              key={f.slug}
              ref={(el) => (vids.current[i] = el)}
              data-src={f.hover}
              poster={f.poster}
              muted
              loop
              playsInline
              preload="none"
              className={`${hover === i ? 'is-on' : ''} ${f.format === '16:9' ? 'is-wide' : ''}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
