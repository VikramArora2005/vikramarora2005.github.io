import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { links } from '../content'
import { gsap, scrollToEl } from '../lib/scroll'
import { prefersReduced } from '../lib/env'

// Borrowed from the end card of The Loop — then cut, because this is where the next one starts.
export default function Contact() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.end-card', start: 'top 70%', end: 'bottom 35%', scrub: 0.6 },
      })
      tl.fromTo('.end-word', { yPercent: 100 }, { yPercent: 0, stagger: 0.12, ease: 'power3.out' })
        .fromTo('.end-slash', { scaleX: 0, rotation: -5 }, { scaleX: 1, rotation: -5, ease: 'power2.inOut' }, '+=0.15')
        .to('.end-word--a', { xPercent: -4, yPercent: -6, ease: 'none' }, '<')
        .to('.end-word--b', { xPercent: 4, yPercent: 6, ease: 'none' }, '<')
        .fromTo('.next-line span span', { yPercent: 110 }, { yPercent: 0, stagger: 0.1, ease: 'power3.out' }, '<0.2')
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="contact" ref={root} className="contact" aria-labelledby="contact-title">
      <div className="end-card" aria-hidden>
        <p className="end-line">
          <span className="end-mask">
            <span className="end-word end-word--a">The</span>
          </span>{' '}
          <span className="end-mask">
            <span className="end-word end-word--b">end.</span>
          </span>
          <span className="end-slash" />
        </p>
      </div>
      <h2 id="contact-title" className="next-line">
        <span>
          <span>Let’s make</span>
        </span>
        <span>
          <span>the next one.</span>
        </span>
      </h2>
      <div className="contact-body">
        <p>
          I’m looking for teams who care about how things feel — studios, agencies, production houses, filmmakers.
          The quickest way to reach me is a message on Instagram.
        </p>
        <a className="contact-cta" href={links.instagram} target="_blank" rel="noreferrer" data-cursor="link">
          <span>
            Message me on Instagram
            <small>{links.handle}</small>
          </span>
          <ArrowUpRight size={36} strokeWidth={1.6} aria-hidden />
        </a>
        {links.email && (
          <p className="contact-mail">
            Or email <a href={`mailto:${links.email}`}>{links.email}</a>
          </p>
        )}
      </div>
      <footer className="foot">
        <span>© {new Date().getFullYear()} Vikram Arora</span>
        <a href={links.instagram} target="_blank" rel="noreferrer">
          Instagram
        </a>
        <button type="button" onClick={() => scrollToEl('#top')}>
          Back to the top
        </button>
      </footer>
    </section>
  )
}
