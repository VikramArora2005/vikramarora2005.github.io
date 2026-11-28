import { credits } from '../content'

export default function Beyond() {
  return (
    <section id="beyond" className="beyond" aria-labelledby="beyond-title">
      <h2 id="beyond-title" className="section-title beyond-title">
        Beyond the frame
      </h2>
      <div className="beyond-text">
        <p>
          Outside the edit, most of my time goes to music. I’m president of Affinity, my college’s music society, and
          before that I led the Western Choir — organising performances, coordinating teams and deadlines, and working
          with musicians from very different backgrounds.
        </p>
        <p>
          I’m also finishing a degree in Information Technology, which is why I’m comfortable trying new tools — AI
          included — wherever they genuinely help the work. And running a small online store taught me how creative
          work actually reaches people.
        </p>
      </div>
      <dl className="roll">
        {credits.map((c) => (
          <div key={c.role + c.name} className="roll-row">
            <dt>{c.role}</dt>
            <dd>
              <span className="roll-name">{c.name}</span>
              {c.note && <span className="roll-note">{c.note}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
