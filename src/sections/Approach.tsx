import { useEffect, useRef, useState } from 'react'
import media from '../data/media.json'
import { gsap, scrollToY, ScrollTrigger } from '../lib/scroll'
import { useDesktop, useReducedMotion, useMobileMotion, MQ } from '../lib/env'

const WORDS = ['A', 'cut', 'is', 'a', 'decision', 'about', 'time.']
// relative clip lengths on the demo timeline, and type sizes once cut
const LENS = [0.6, 1.1, 0.5, 0.5, 2.1, 0.9, 1.8]
const SIZES = [0.5, 0.9, 0.45, 0.45, 1.25, 0.7, 1.6]

const PASSES = [
  {
    name: 'Raw',
    text: 'Everything is there and nothing is decided yet. Flat, even, all at one pace.',
    readout: [['Clips', '1'], ['Grade', 'Log, ungraded'], ['Audio', 'None']],
  },
  {
    name: 'Cut',
    text: 'Now it’s about time: what comes first, how long each beat holds, where the eye lands next.',
    readout: [['Clips', '7'], ['Shortest hold', '0.5 s'], ['Longest hold', '2.1 s']],
  },
  {
    name: 'Grade',
    text: 'Colour sets the room. Deep blacks, warm highlights, light falling off the way a lamp does at night.',
    readout: [['Temperature', '3200 K'], ['Lift', '−0.03'], ['Gain', '+0.06']],
  },
  {
    name: 'Sound',
    text: 'Then sound — which is really where it started. Cuts land on hits, and the quiet is placed as carefully as the loud.',
    readout: [['A1', 'Music'], ['A2', 'Hits and risers'], ['Cuts on hits', '6 of 6']],
  },
]

const wave = (media as Record<string, { peaks: number[] }>)['the-loop'].peaks.slice(40, 150)

export default function Approach() {
  const root = useRef<HTMLElement>(null)
  const [pass, setPass] = useState(0)
  const desktop = useDesktop()
  const reduced = useReducedMotion()
  const pinned = desktop && !reduced
  const mobileMotion = useMobileMotion()
  const stRef = useRef<ScrollTrigger | null>(null)

  // phones & tablets: the viewer is CSS-sticky inside a tall runway; scroll scrubs the passes
  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add(MQ.mobile, () => {
      const st = ScrollTrigger.create({
        trigger: '.passes',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setPass(Math.min(3, Math.floor(self.progress * 4.0001))),
      })
      stRef.current = st
      gsap.from('.pass-viewer', {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.passes', start: 'top 75%', once: true },
      })
    })
    return () => mm.revert()
  }, [])

  useEffect(() => {
    if (!pinned) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.passes',
          start: 'top top',
          end: '+=260%',
          pin: true,
          scrub: true,
          onUpdate: (st) => setPass(Math.min(3, Math.floor(st.progress * 4.0001))),
        },
      })
      stRef.current = tl.scrollTrigger ?? null
    }, root)
    return () => ctx.revert()
  }, [pinned])

  let acc = 0
  const total = LENS.reduce((a, b) => a + b, 0)
  const starts = LENS.map((l) => {
    const s = acc
    acc += l
    return s / total
  })

  return (
    <section id="approach" ref={root} className="approach" aria-labelledby="approach-title">
      <div className={`passes ${mobileMotion ? 'm-motion' : ''}`} data-pass={pass}>
        <div className="passes-inner">
        <header className="passes-head">
          <h2 id="approach-title" className="section-title">
            How I cut
          </h2>
          <p>One line, four passes — the order every edit of mine goes through.</p>
        </header>

        <div className="passes-body">
          <div className="pass-viewer">
            <div className="pass-screen">
              <p className="pass-line" aria-label={WORDS.join(' ')}>
                {WORDS.map((w, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="pass-word"
                    style={{ ['--s' as string]: SIZES[i], ['--d' as string]: `${i * 70}ms` }}
                  >
                    {w}
                  </span>
                ))}
              </p>
              <span className="pass-vignette" aria-hidden />
            </div>
            <div className="pass-tracks" aria-hidden>
              <div className="pass-track pass-track--v">
                <span className="pass-tl">V1</span>
                <div className="pass-lane">
                  <span className="pass-clip pass-clip--raw">statement_raw.mov</span>
                  {WORDS.map((w, i) => (
                    <span
                      key={i}
                      className="pass-clip pass-clip--cut"
                      style={{ left: `${starts[i] * 100}%`, width: `${(LENS[i] / total) * 100}%`, ['--d' as string]: `${i * 50}ms` }}
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pass-track pass-track--a">
                <span className="pass-tl">A1</span>
                <div className="pass-lane">
                  <svg viewBox={`0 0 ${wave.length} 40`} preserveAspectRatio="none" className="pass-wave">
                    {wave.map((p, i) => (
                      <rect key={i} x={i + 0.15} width={0.7} y={20 - p * 18} height={Math.max(0.6, p * 36)} />
                    ))}
                  </svg>
                  {starts.slice(1).map((s, i) => (
                    <i key={i} className="pass-hit" style={{ left: `${s * 100}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pass-inspector">
            <div className="pass-tabs" role="tablist" aria-label="Passes">
              {PASSES.map((p, i) => (
                <button
                  key={p.name}
                  role="tab"
                  type="button"
                  aria-selected={pass === i}
                  className={pass === i ? 'is-on' : ''}
                  onClick={() => {
                    const st = stRef.current
                    if ((pinned || mobileMotion) && st) scrollToY(st.start + ((st.end - st.start) * (i + 0.5)) / 4)
                    else setPass(i)
                  }}
                >
                  <span className="tc">{i + 1}</span> {p.name}
                </button>
              ))}
            </div>
            <div className="pass-copy" role="tabpanel" aria-live="polite">
              <p className="pass-count">
                Pass {pass + 1} of 4
              </p>
              <h3>{PASSES[pass].name}</h3>
              <p>{PASSES[pass].text}</p>
              <dl>
                {PASSES[pass].readout.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd className="tc">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="pass-wheels" aria-hidden>
                {['Lift', 'Gamma', 'Gain'].map((w, i) => (
                  <span key={w} className="wheel" style={{ ['--i' as string]: i }}>
                    <i />
                    <em>{w}</em>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>

      <div className="about">
        <h2 className="about-hi">Hi, I’m Vikram.</h2>
        <div className="about-text">
          <p>
            Music is the thing I’d point to first. I make tracks in FL Studio, and producing is how I learned sound
            design — how a build, a drop or a pause changes what you feel. It’s also why I edit the way I do: the
            sound decides where the picture moves.
          </p>
          <p>
            Right now I edit freelance, mostly short-form work for brands and small social media agencies who find me
            on Instagram. On my own time I shoot and cut short films, usually about something I’m working through —
            ideas, stalling, starting anyway.
          </p>
          <p>
            I don’t want to stay only in the edit. I want to go further into cinematography, sound design, motion and
            creative direction, and do it alongside people who care how a thing feels as much as how it looks. New
            tools are part of that: I use AI generation when it helps an idea, never instead of one.
          </p>
        </div>
      </div>
    </section>
  )
}
