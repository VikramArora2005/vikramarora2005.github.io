import { useState } from 'react'
import { tools } from '../content'

// A small mixing desk. Each tool is a channel; the one you're on gets the fader.
export default function Tools() {
  const [on, setOn] = useState(0)
  const t = tools[on]
  return (
    <section id="tools" className="tools" aria-labelledby="tools-title">
      <div className="tools-head">
        <h2 id="tools-title" className="section-title">
          On the desk
        </h2>
        <p>The tools change. The ear and the eye are the constants. This is what I’m working with right now.</p>
      </div>

      <div className="desk">
        <div className="desk-strips" role="listbox" aria-label="Tools" aria-activedescendant={`tool-${on}`}>
          {tools.map((tool, i) => (
            <button
              key={tool.name}
              id={`tool-${i}`}
              type="button"
              role="option"
              aria-selected={on === i}
              className={`strip ${on === i ? 'is-on' : ''}`}
              onPointerEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              onClick={() => setOn(i)}
              style={{ ['--lvl' as string]: on === i ? 0.92 : 0.18 + ((i * 37) % 30) / 100 }}
            >
              <span className="strip-group">{tool.group}</span>
              <span className="strip-meter" aria-hidden>
                {Array.from({ length: 10 }, (_, k) => (
                  <i key={k} style={{ ['--k' as string]: k }} />
                ))}
              </span>
              <span className="strip-slot" aria-hidden>
                <span className="strip-knob" />
              </span>
              <span className="strip-name">{tool.short}</span>
            </button>
          ))}
        </div>
        <div className="desk-readout" aria-live="polite">
          <p className="desk-ch tc">
            Ch {String(on + 1).padStart(2, '0')} {t.group}
          </p>
          <p className="desk-name">{t.name}</p>
          <p className="desk-use">{t.use}</p>
        </div>
      </div>
    </section>
  )
}
