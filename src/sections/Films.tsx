import { useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import LazyVideo from '../components/LazyVideo'
import { personal, gelStills, loopFrames, type Film } from '../content'
import { gsap, ScrollTrigger, scrollToY } from '../lib/scroll'
import { prefersReduced, isDesktop, useDesktop, useReducedMotion } from '../lib/env'
import { openFilm, useOpenFilm } from '../lib/viewer'

const film = (s: string) => personal.find((f) => f.slug === s)!

function Meta({ f, align = 'left' }: { f: Film; align?: 'left' | 'right' }) {
  return (
    <div className={`meta meta--${align}`}>
      <p className="meta-kind">{f.kind}</p>
      <h3 className="meta-title">{f.title}</h3>
      <p className="meta-blurb">{f.blurb}</p>
      <dl className="meta-specs">
        <div>
          <dt>Role</dt>
          <dd>{f.role}</dd>
        </div>
        <div>
          <dt>Runtime</dt>
          <dd className="tc">{f.runtime}</dd>
        </div>
        <div>
          <dt>Frame</dt>
          <dd className="tc">
            {f.format}, {f.fps} fps
          </dd>
        </div>
      </dl>
      {f.credit && <p className="meta-credit">{f.credit}</p>}
      <button type="button" className="watch" onClick={() => openFilm(f.slug)} data-cursor="link">
        <Play size={16} strokeWidth={2.25} aria-hidden />
        Watch with sound
      </button>
    </div>
  )
}

/* ---------- To Create a Feeling: the page itself goes through the gels ---------- */
function Feeling() {
  const f = film('create-a-feeling')
  const root = useRef<HTMLElement>(null)
  const [gel, setGel] = useState(0)
  const desktop = useDesktop()
  const reduced = useReducedMotion()
  const stRef = useRef<ScrollTrigger | null>(null)
  const pinned = desktop && !reduced

  useEffect(() => {
    if (!desktop || reduced) return
    const ctx = gsap.context(() => {
      const imgs = gsap.utils.toArray<HTMLElement>('.feel-still')
      const n = gelStills.length - 1
      const tl = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: `+=${n * 45}%`,
          pin: '.feel-pin',
          scrub: 0.4,
          onUpdate: (st) => setGel(Math.round(st.progress * n)),
        },
      })
      stRef.current = tl.scrollTrigger ?? null
      gelStills.forEach((g, i) => {
        if (!i) return
        tl.to('.feel-bg', { backgroundColor: g.color }, i - 1).to(imgs[i], { opacity: 1 }, i - 1)
      })
    }, root)
    return () => ctx.revert()
  }, [desktop, reduced])

  return (
    <article ref={root} className="film film-feeling" aria-labelledby="t-feeling">
      <div className="feel-pin">
        <div className="feel-bg" aria-hidden style={pinned ? undefined : { background: gelStills[gel].color }} />
        <div className="feel-left">
          <blockquote className="feel-quote">
            <p>
              <span>“To create</span> <span>a feeling,</span> <span>you must betray</span> <span>perfection.”</span>
            </p>
          </blockquote>
        <div className="feel-gels">
            <p className="feel-gel-now" aria-live="polite">
              <span className="tc">Gel {gel + 1}/{gelStills.length}</span> {gelStills[gel].name}
            </p>
            <ol>
              {gelStills.map((g, i) => (
                <li key={g.name}>
                  <button
                    type="button"
                    style={{ background: g.color }}
                    className={i === gel ? 'is-on' : ''}
                    aria-label={`Show the ${g.name.toLowerCase()} frame`}
                    aria-pressed={i === gel}
                    onClick={() => {
                      const st = stRef.current
                      if (pinned && st) {
                        const y = st.start + ((st.end - st.start) * i) / (gelStills.length - 1)
                        scrollToY(y + 2)
                      } else setGel(i)
                    }}
                  />
                </li>
              ))}
            </ol>
          </div>
        </div>
        <button
          type="button"
          className="feel-frame"
          onClick={() => openFilm(f.slug)}
          aria-label={`Play ${f.title}`}
          data-cursor="play"
          data-cursor-label="Play"
        >
          {gelStills.map((g, i) => (
            <img
              key={g.src}
              src={g.src}
              alt=""
              className="feel-still"
              loading="lazy"
              decoding="async"
              style={{ opacity: pinned ? (i === 0 ? 1 : 0) : i === gel ? 1 : 0 }}
            />
          ))}
          <span className="vf" aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>
        <div className="feel-meta" id="t-feeling">
          <Meta f={f} />
        </div>
      </div>
    </article>
  )
}

/* ---------- The Loop: a contact strip that runs sideways ---------- */
const loopTimes = [2.5, 3.75, 6.25, 11.25, 15.0, 20.0, 27.5, 28.75, 33.75, 35.0, 42.5, 47.5, 57.5, 61.25, 68.75, 71.25]

function Loop() {
  const f = film('the-loop')
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const desktop = useDesktop()
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!desktop || reduced) return
    const ctx = gsap.context(() => {
      const el = track.current!
      const dist = () => el.offsetLeft + el.scrollWidth - window.innerWidth
      gsap.to(el, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: '.loop-pin',
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      })
    }, root)
    return () => ctx.revert()
  }, [desktop, reduced])

  const go = (dir: number) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <article ref={root} className={`film film-loop ${desktop && !reduced ? "" : "static"}`} aria-labelledby="t-loop">
      <div className="loop-pin">
        <div className="loop-head" id="t-loop">
          <Meta f={f} />
        </div>
        <div
          ref={track}
          className="loop-track"
          tabIndex={desktop && !reduced ? -1 : 0}
          aria-label="Frames from The Loop"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1)
            if (e.key === 'ArrowLeft') go(-1)
          }}
        >
          {loopFrames.map((src, i) => (
            <figure key={src} className="loop-frame">
              <img src={src} alt="" loading="lazy" decoding="async" />
              <figcaption className="tc">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <span>
                  {`00:00:${String(Math.floor(loopTimes[i])).padStart(2, '0')}:${String(Math.round((loopTimes[i] % 1) * 30)).padStart(2, '0')}`}
                </span>
              </figcaption>
            </figure>
          ))}
          <button
            type="button"
            className="loop-end"
            onClick={() => openFilm(f.slug)}
            data-cursor="play"
            data-cursor-label="Play"
          >
            <span className="loop-end-video">
              <LazyVideo src={f.hover} poster={f.poster} />
            </span>
            <span className="loop-end-label">
              <Play size={18} aria-hidden /> Watch all 87 seconds
            </span>
          </button>
        </div>
        {(!desktop || reduced) && (
          <div className="loop-nav">
            <button type="button" onClick={() => go(-1)} aria-label="Previous frames">
              Previous
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next frames">
              Next
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

/* ---------- The Idea: chapter cards behind the film ---------- */
function Idea() {
  const f = film('the-idea')
  const root = useRef<HTMLElement>(null)
  const desktop = useDesktop()
  const reduced = useReducedMotion()
  const open = useOpenFilm()

  useEffect(() => {
    if (!desktop || reduced) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.inOut' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: '+=200%', pin: '.idea-pin', scrub: 0.5 },
      })
      tl.to({}, { duration: 0.35 })
        .fromTo('.idea-card--2', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5 })
        .set('.idea-card--1', { autoAlpha: 0 })
        .to({}, { duration: 0.35 })
        .to('.idea-card--2', { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.55 })
        .from('.idea-frame', { scale: 1.12, duration: 0.55 }, '<')
        .fromTo('.idea-close span', { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.1, ease: 'power3.out' }, '-=0.15')
        .from('.idea-meta', { autoAlpha: 0, y: 30, duration: 0.4 }, '<')
        .to({}, { duration: 0.5 })
    }, root)
    return () => ctx.revert()
  }, [desktop, reduced])

  return (
    <article ref={root} className={`film film-idea ${desktop && !reduced ? "" : "static"}`} aria-labelledby="t-idea">
      <div className="idea-pin">
        <div className="idea-bg" aria-hidden />
        <div className="idea-stage">
          <div className="idea-close" aria-label="Closing lines of the film">
            <p>
              <span>Not everything worth creating</span>
            </p>
            <p>
              <span>begins on purpose.</span>
            </p>
            <p className="idea-close-2">
              <span>What seems wrong at first often becomes the reason it works.</span>
            </p>
          </div>
          <button
            type="button"
            className="idea-frame"
            onClick={() => openFilm(f.slug)}
            aria-label={`Play ${f.title}`}
            data-cursor="play"
            data-cursor-label="Play"
          >
            <LazyVideo src={f.src} poster={f.poster} audible hold={!!open} className="idea-video" />
            <span className="vf" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </span>
          </button>
          <div className="idea-meta" id="t-idea">
            <Meta f={f} align="right" />
          </div>
        </div>
        <div className="idea-card idea-card--1" aria-hidden>
          <p className="ch-title">The idea</p>
          <p className="ch-sub">“a mistake”</p>
        </div>
        <div className="idea-card idea-card--2" aria-hidden>
          <p className="ch-title ch-title--split">The process</p>
        </div>
      </div>
    </article>
  )
}

/* ---------- Why Don't I Just Document: the one widescreen piece ---------- */
function Document() {
  const f = film('just-document')
  const root = useRef<HTMLElement>(null)
  const open = useOpenFilm()

  useEffect(() => {
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.doc-bar',
        { scaleY: 1 },
        {
          scaleY: 0,
          ease: 'none',
          scrollTrigger: { trigger: '.doc-screen', start: 'top 85%', end: 'center 55%', scrub: 0.4 },
        },
      )
      if (isDesktop())
        gsap.fromTo(
          '.doc-screen',
          { scale: 0.84 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: '.doc-screen', start: 'top bottom', end: 'center 55%', scrub: 0.4 } },
        )
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <article ref={root} className="film film-doc" aria-labelledby="t-doc">
      <button
        type="button"
        className="doc-screen"
        onClick={() => openFilm(f.slug)}
        aria-label={`Play ${f.title}`}
        data-cursor="play"
        data-cursor-label="Play"
      >
        <LazyVideo src={f.src} poster={f.poster} audible hold={!!open} className="doc-video" />
        <span className="doc-bar doc-bar--t" aria-hidden />
        <span className="doc-bar doc-bar--b" aria-hidden />
      </button>
      <div className="doc-meta" id="t-doc">
        <Meta f={f} />
      </div>
    </article>
  )
}

export default function Films() {
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 800)
    return () => clearTimeout(id)
  }, [])
  return (
    <section id="films" className="films" aria-labelledby="films-title">
      <header className="films-head">
        <h2 id="films-title" className="section-title">
          Films I made
          <br />
          on my own time
        </h2>
        <p className="films-lede">
          Personal work comes first here. Each of these started as something I needed to figure out — then I shot
          it, cut it and built its sound myself.
        </p>
      </header>
      <Feeling />
      <Loop />
      <Idea />
      <Document />
    </section>
  )
}
