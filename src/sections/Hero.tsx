import { useEffect, useLayoutEffect, useRef } from 'react'
import LazyVideo from '../components/LazyVideo'
import SoundToggle from '../components/SoundToggle'
import { personal } from '../content'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { readBands, useSound } from '../lib/sound'
import { prefersReduced, tc, isDesktop, isFine, MQ } from '../lib/env'
import { openFilm, useOpenFilm } from '../lib/viewer'

const NAME = 'VIKRAM ARORA'
const BASE_W = 58

const byslug = (s: string) => personal.find((f) => f.slug === s)!
const panels = [
  { film: byslug('the-idea'), pos: 'l' },
  { film: byslug('create-a-feeling'), pos: 'c' },
  { film: byslug('the-loop'), pos: 'r' },
]

function Panel({ film, pos, hold }: { film: (typeof panels)[number]['film']; pos: string; hold: boolean }) {
  const tcRef = useRef<HTMLSpanElement>(null)
  return (
    <button
      type="button"
      className={`hero-panel hero-panel--${pos}`}
      onClick={() => openFilm(film.slug)}
      aria-label={`Play ${film.title}`}
      data-cursor="play"
      data-cursor-label="Play"
    >
      <span className="hero-panel-frame">
        <LazyVideo
          src={pos === 'c' ? film.src : film.hero!}
          poster={film.poster}
          eager
          hold={hold}
          audible={pos === 'c'}
          startAt={pos === 'c' ? 13.9 : 0}
          className="hero-panel-video"
          onTime={(t) => {
            if (tcRef.current) tcRef.current.textContent = tc(t, 24)
          }}
        />
        <span className="vf" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
        {pos === 'c' && <span className="hero-rec" aria-hidden />}
      </span>
      <span className="hero-panel-cap">
        <span>{film.title}</span>
        <span ref={tcRef} className="tc">
          00:00:00:00
        </span>
      </span>
    </button>
  )
}

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const nameRef = useRef<HTMLHeadingElement>(null)
  const sound = useSound()
  const open = useOpenFilm()

  // Fit the name to the full width at its condensed setting.
  useLayoutEffect(() => {
    const h = nameRef.current
    if (!h) return
    const fit = () => {
      const letters = h.querySelectorAll<HTMLElement>('.ltr')
      const prev = Array.from(letters).map((l) => l.style.getPropertyValue('--w'))
      letters.forEach((l) => l.style.setProperty('--w', String(BASE_W)))
      h.style.fontSize = '100px'
      let minL = Infinity
      let maxR = -Infinity
      letters.forEach((l) => {
        if (l.classList.contains('ltr--space')) return
        const r = l.getBoundingClientRect()
        minL = Math.min(minL, r.left)
        maxR = Math.max(maxR, r.right)
      })
      const w = maxR - minL
      const cs = getComputedStyle(h.parentElement!)
      const avail = h.parentElement!.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      h.style.fontSize = `${Math.min(100 * (avail / w), window.innerHeight * 0.5)}px`
      letters.forEach((l, i) => prev[i] && l.style.setProperty('--w', prev[i]))
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(h.parentElement!)
    return () => ro.disconnect()
  }, [])

  // One orchestrated entrance: an anamorphic squeeze into the name, then the frames.
  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const outer = gsap.utils.toArray<HTMLElement>('.ltr')
      if (prefersReduced()) {
        gsap.set(outer, { '--w': BASE_W })
        return
      }
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo(outer, { '--w': 150, yPercent: 105 }, { '--w': BASE_W, yPercent: 0, duration: 1.25, stagger: 0.035 })
        .from('.hero-panel', { clipPath: 'inset(50% 0 50% 0)', duration: 1.05, stagger: 0.08, ease: 'expo.inOut' }, 0.15)
        .from('.hero-foot > *', { y: 24, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.55)
    }, root)
    return () => ctx.revert()
  }, [ready])

  // Scroll: side frames slide off, the name scatters, the centre frame becomes the screen.
  useEffect(() => {
    if (!ready || prefersReduced() || !isDesktop()) return
    const ctx = gsap.context(() => {
      const c = root.current!.querySelector<HTMLElement>('.hero-panel--c .hero-panel-frame')!
      const geo = () => {
        const r = c.getBoundingClientRect()
        const scrollY = window.scrollY
        const top = r.top + scrollY - (root.current!.getBoundingClientRect().top + scrollY)
        return { r, top }
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=110%',
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          refreshPriority: 10, // created after the intro, but first on the page
        },
      })
      tl.to('.hero-panel--l', { xPercent: -160, opacity: 0, ease: 'power2.in', duration: 0.6 }, 0)
        .to('.hero-panel--r', { xPercent: 160, opacity: 0, ease: 'power2.in', duration: 0.6 }, 0)
        .to('.hero-panel-cap', { opacity: 0, duration: 0.2 }, 0)
        .to('.hero-foot', { opacity: 0, y: -30, duration: 0.35 }, 0)
        .to(
          '.ltr',
          {
            yPercent: (i) => (i % 2 ? -1 : 1) * (60 + (i % 3) * 30),
            opacity: 0,
            duration: 0.55,
            stagger: { each: 0.02, from: 'center' },
            ease: 'power2.in',
          },
          0.05,
        )
        .to(
          c,
          {
            scale: () => {
              const { r } = geo()
              return Math.max(window.innerWidth / r.width, window.innerHeight / r.height) * 1.02
            },
            x: () => {
              const { r } = geo()
              return window.innerWidth / 2 - (r.left + r.width / 2)
            },
            y: () => {
              const { r, top } = geo()
              void top
              return window.innerHeight / 2 - (r.top - (root.current!.getBoundingClientRect().top) + r.height / 2)
            },
            ease: 'power2.inOut',
            duration: 1,
          },
          0,
        )
        .to('.hero-panel--c .vf, .hero-rec', { opacity: 0, duration: 0.3 }, 0.2)
    }, root)
    const id = setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => {
      clearTimeout(id)
      ctx.revert()
    }
  }, [ready])

  // Phones & tablets: the same exit, without pinning — the frame pushes in toward the
  // viewer while the name scatters, scrubbed to the scroll as the hero leaves.
  useEffect(() => {
    if (!ready) return
    const mm = gsap.matchMedia(root)
    mm.add(MQ.mobile, () => {
      const tl = gsap.timeline({
        defaults: { ease: 'none', immediateRender: false },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 10%', scrub: 0.4 },
      })
      tl.fromTo('.hero-panel--c .hero-panel-frame', { scale: 1, yPercent: 0 }, { scale: 1.16, yPercent: -5 }, 0)
        .fromTo(
          '.ltr',
          { yPercent: 0, opacity: 1 },
          {
            yPercent: (i) => (i % 2 ? -1 : 1) * (45 + (i % 3) * 25),
            opacity: 0,
            ease: 'power1.in',
            stagger: { each: 0.02, from: 'center' },
          },
          0,
        )
        .fromTo('.hero-panel-cap', { opacity: 1 }, { opacity: 0, duration: 0.3 }, 0)
        .fromTo('.hero-panel--l', { xPercent: 0, opacity: 1 }, { xPercent: -45, opacity: 0, duration: 0.6 }, 0)
        .fromTo('.hero-panel--r', { xPercent: 0, opacity: 1 }, { xPercent: 45, opacity: 0, duration: 0.6 }, 0)
    })
    return () => mm.revert()
  }, [ready])

  // The name listens: each letter is one band of the live spectrum.
  useEffect(() => {
    const h = nameRef.current
    if (!h) return
    const inner = Array.from(h.querySelectorAll<HTMLElement>('.ltr-i'))
    const n = inner.length
    const out = new Float32Array(n)
    const avg = new Float32Array(n)
    const peak = new Float32Array(n).fill(0.05)
    let raf = 0
    let visible = true
    let px = -1e4
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(h)
    const centres = () => inner.map((s) => {
      const r = s.getBoundingClientRect()
      return r.left + r.width / 2
    })
    let cx = centres()
    const onMove = (e: PointerEvent) => (px = e.clientX)
    const onResize = () => (cx = centres())
    if (isFine()) window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', onResize)
    const reduced = prefersReduced()
    // phones stack the name on two lines near the top bar, so they stretch a little less
    const cap = window.innerWidth < 768 ? 1.55 : 1.95
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      if (sound) readBands(n, out)
      for (let i = 0; i < n; i++) {
        let s = 1
        if (sound) {
          // each letter jumps on its band's hits (rise above its own recent average), then settles
          const flux = Math.max(0, out[i] - avg[i])
          avg[i] += (out[i] - avg[i]) * 0.08
          peak[i] = Math.max(peak[i] * 0.995, flux, 0.04)
          // louder level (always visible) + a kick on each hit
          s = Math.min(cap, s + out[i] * 0.55 + Math.pow(flux / peak[i], 1.3) * 0.6)
        }
        else if (!reduced) {
          const d = Math.abs(px - cx[i]) / (window.innerWidth * 0.12)
          s += Math.max(0, 1 - d) * 0.14
        }
        inner[i].style.transform = `scaleY(${s.toFixed(3)})`
      }
    }
    const kick = setTimeout(
      () => {
        cx = centres()
        raf = requestAnimationFrame(tick)
      },
      sound ? 0 : 1600,
    )
    return () => {
      clearTimeout(kick)
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
    }
  }, [sound])

  return (
    <section id="top" ref={root} className="hero" aria-labelledby="hero-name">
      <div className="hero-glow" aria-hidden />
      <div className="hero-stage">
        {panels.map((p) => (
          <Panel key={p.pos} film={p.film} pos={p.pos} hold={!!open} />
        ))}
        <div className="hero-name-wrap">
          <h1 id="hero-name" ref={nameRef} className="hero-name" aria-label="Vikram Arora">
            {NAME.split(' ').map((word, w) => (
              <span key={w} className="hero-word">
                {w > 0 && (
                  <span className="ltr ltr--space" aria-hidden>
                    {' '}
                  </span>
                )}
                {word.split('').map((ch, i) => (
                  <span key={i} className="ltr" aria-hidden style={{ ['--w' as string]: 150 }}>
                    <span className="ltr-i">{ch}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
        </div>
      </div>
      <div className="hero-foot">
        <p className="hero-line">
          Cut by eye.
          <br />
          Timed by ear.
        </p>
        <p className="hero-intro">
          I edit, shoot and make music. To me, picture and sound are one material — I cut them together, so the
          timing is felt before it’s seen.
        </p>
        <div className="hero-sound">
          <SoundToggle variant="hero" />
          <span>Sound on, and the name listens.</span>
        </div>
      </div>
    </section>
  )
}
