import { useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import LazyVideo from '../components/LazyVideo'
import { personal, gelStills, loopFrames, type Film } from '../content'
import { gsap, ScrollTrigger, scrollToY } from '../lib/scroll'
import { prefersReduced, isDesktop, useDesktop, useReducedMotion, useMobileMotion, MQ } from '../lib/env'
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
  const mobileMotion = useMobileMotion()
  const stRef = useRef<ScrollTrigger | null>(null)
  const pinned = desktop && !reduced
  const scrolled = pinned || mobileMotion // GSAP drives the gels

  // the gel run: background floods through each colour as its still fades up
  const gelTimeline = (tl: gsap.core.Timeline) => {
    const imgs = gsap.utils.toArray<HTMLElement>('.feel-still')
    gelStills.forEach((g, i) => {
      if (!i) return
      tl.to('.feel-bg', { backgroundColor: g.color }, i - 1).to(imgs[i], { opacity: 1 }, i - 1)
    })
    return tl
  }

  useEffect(() => {
    const n = gelStills.length - 1
    const mm = gsap.matchMedia(root)
    // desktop: unchanged — pin the scene and scrub through the gels
    mm.add(MQ.desktop, () => {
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
      gelTimeline(tl)
    })
    // phones & tablets: the frame sticks (CSS sticky, no JS pin) while the same gel run scrubs
    mm.add(MQ.mobile, () => {
      const tl = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: '.feel-track',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
          onUpdate: (st) => setGel(Math.round(st.progress * n)),
        },
      })
      stRef.current = tl.scrollTrigger ?? null
      gelTimeline(tl)
      gsap.fromTo(
        '.feel-frame',
        { scale: 0.88, opacity: 0.6 },
        { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.feel-track', start: 'top 85%', end: 'top top', scrub: 0.3 } },
      )
    })
    return () => {
      stRef.current = null
      mm.revert()
    }
  }, [])

  return (
    <article ref={root} className={`film film-feeling ${mobileMotion ? 'm-motion' : ''}`} aria-labelledby="t-feeling">
      <div className="feel-pin">
        <div className="feel-bg" aria-hidden style={scrolled ? undefined : { background: gelStills[gel].color }} />
        <div className="feel-track">
          <div className="feel-stage">
            <div className="feel-left">
              <blockquote className="feel-quote">
                <p>
                  <span>“To create</span> <span>a feeling,</span> <span>you must betray</span> <span>perfection.”</span>
                </p>
              </blockquote>
              <div className="feel-gels">
                <p className="feel-gel-now" aria-live="polite">
                  <span className="tc">
                    Gel {gel + 1}/{gelStills.length}
                  </span>{' '}
                  {gelStills[gel].name}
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
                          if (scrolled && st) {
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
                  style={{ opacity: scrolled ? (i === 0 ? 1 : 0) : i === gel ? 1 : 0 }}
                />
              ))}
              <span className="vf" aria-hidden>
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className="tap-hint" aria-hidden>
                Tap to play
              </span>
            </button>
          </div>
        </div>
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
  const mobileMotion = useMobileMotion()
  const [frame, setFrame] = useState(0)
  const [swiped, setSwiped] = useState(false)
  const bar = useRef<HTMLSpanElement>(null)

  // phones: frames deal in from the right as the strip arrives
  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add(MQ.mobile, () => {
      gsap.from('.loop-frame, .loop-end', {
        x: 70,
        opacity: 0,
        duration: 0.8,
        ease: 'expo.out',
        stagger: 0.07,
        scrollTrigger: { trigger: '.loop-track', start: 'top 85%', once: true },
      })
    })
    return () => mm.revert()
  }, [])

  // native swipe drives the frame counter and progress bar
  const onTrackScroll = () => {
    const el = track.current
    if (!el || desktop) return
    const max = el.scrollWidth - el.clientWidth
    const p = max > 0 ? el.scrollLeft / max : 0
    if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.02, p)})`
    const first = el.querySelector<HTMLElement>('.loop-frame')
    const step = first ? first.offsetWidth + 14 : 1
    setFrame(Math.min(loopFrames.length - 1, Math.round(el.scrollLeft / step)))
    if (!swiped && el.scrollLeft > 20) setSwiped(true)
  }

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
          onScroll={onTrackScroll}
        >
          {loopFrames.map((src, i) => (
            <figure
              key={src}
              className="loop-frame"
              onClick={desktop ? undefined : () => openFilm(f.slug, loopTimes[i])}
            >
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
        {!desktop && (
          <div className="loop-meter" aria-live="polite">
            <span className="tc">
              {String(frame + 1).padStart(2, '0')} / {loopFrames.length}
            </span>
            <span className="loop-meter-bar" aria-hidden>
              <span ref={bar} />
            </span>
            <span className={`loop-hint ${swiped ? 'is-gone' : ''}`}>
              {mobileMotion ? 'Swipe, then tap a frame to play from there' : 'Tap a frame to play from there'}
            </span>
          </div>
        )}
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
  const mobileMotion = useMobileMotion()
  const open = useOpenFilm()

  // phones & tablets: the title cards are CSS-sticky — "The process" slides up over
  // "The idea" like the cut in the film; these tweens add the motion around that.
  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add(MQ.mobile, () => {
      gsap.fromTo(
        '.idea-card--1 .ch-title, .idea-card--1 .ch-sub',
        { scale: 1, opacity: 1 },
        {
          scale: 0.84,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: { trigger: '.idea-card--2', start: 'top bottom', end: 'top top', scrub: 0.3 },
        },
      )
      gsap.fromTo(
        '.idea-card--2 .ch-title',
        { yPercent: 35, textShadow: '0em 0em 0 #b4170f' },
        {
          yPercent: 0,
          textShadow: '0.035em 0.035em 0 #b4170f',
          ease: 'none',
          scrollTrigger: { trigger: '.idea-card--2', start: 'top bottom', end: 'top 20%', scrub: 0.3 },
        },
      )
      gsap.fromTo(
        '.idea-frame',
        { scale: 1.1 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: '.idea-stage', start: 'top bottom', end: 'center center', scrub: 0.3 } },
      )
      gsap.fromTo(
        '.idea-close span',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.idea-close', start: 'top 85%', once: true },
        },
      )
    })
    return () => mm.revert()
  }, [])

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
    <article
      ref={root}
      className={`film film-idea ${desktop && !reduced ? '' : 'static'} ${mobileMotion ? 'm-motion' : ''}`}
      aria-labelledby="t-idea"
    >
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
        <div className="idea-cards">
          <div className="idea-card idea-card--1" aria-hidden>
            <p className="ch-title">The idea</p>
            <p className="ch-sub">“a mistake”</p>
          </div>
          <div className="idea-card idea-card--2" aria-hidden>
            <p className="ch-title ch-title--split">The process</p>
          </div>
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
