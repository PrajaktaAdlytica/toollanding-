import React, { useState } from 'react'
import { Blueprint } from './Blueprint'
import { records } from './Stage'
import { href } from './site'
import {
  ArrowRight,
  ArrowUpRight,
  ChartLineUp,
  FileText,
  ClipboardText,
  Factory,
  FolderOpen,
} from './icons'

function TracePlot() {
  const samples = records[1].values
  const points = samples.map((v, i) => [52 + i * 80, 306 - v * 6])
  return (
    <svg
      className="inspection-trace"
      viewBox="0 0 490 360"
      role="img"
      aria-label={'P-22 load trace in kilonewtons, ' + samples.join(', ')}
    >
      {[0, 10, 20, 30, 40].map((v) => (
        <g key={v} transform={'translate(0 ' + (306 - v * 6) + ')'}>
          <text x="30" y="5" textAnchor="end">
            {v}
          </text>
          <path opacity=".4" stroke="currentColor" d="M44 0H465" strokeDasharray="4 3" />
        </g>
      ))}
      <text x="12" y="28">
        kN
      </text>
      <text x="452" y="345" textAnchor="end">
        CYCLE →
      </text>
      <polyline points={points.join(' ')} stroke="#ffb280" strokeWidth="3" fill="none" />
      {points.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" stroke="#ffb280" strokeWidth="3" fill="#132d35" />
      ))}
      <text x="292" y="56" textAnchor="middle">
        37 kN
      </text>
    </svg>
  )
}

const sources = [
  [FileText, 'Die card', '12 Jun', 'Rev C', 'DC-417', 'Signed die card for D-417.'],
  [ChartLineUp, 'Load trace', '18 Apr', 'Rev B', 'LT-22', 'The P-22 trace predates the signed card.'],
]
export function Desk({ open }) {
  const [i, pick] = useState(0)
  const [, title, date, rev, id, note] = sources[i]
  return (
    <section id="source" aria-labelledby="desk-heading">
      <div className="desk-track">
        <div className="desk">
          <div className="desk-copy">
            <div className="micro eyebrow">02 / Source records</div>
            <h2 id="desk-heading">
              Check the <em>source.</em>
            </h2>
            <div className="record-switch" role="group" aria-label="Preview a source record">
              {sources.map(([Icon, name, when, revision], j) => (
                <button
                  key={name}
                  onClick={() => pick(j)}
                  aria-pressed={i === j}
                  aria-controls="record-preview"
                >
                  <Icon />
                  <strong>{name}</strong>
                  <span>{when}</span>
                  <span>{revision}</span>
                </button>
              ))}
            </div>
            <button className="cta rust" onClick={() => open('review', 1)}>
              Inspect the records <ArrowRight />
            </button>
            <p className="micro muted">Demo · Simulated data</p>
          </div>
          <figure className="light-table" id="record-preview" aria-live="polite">
            <div className="draft-panel">
              <div className="draft-legend micro">
                <span>
                  {id} / {title}
                </span>
                <span>{date}</span>
              </div>
              <div className="draft-drawing" key={i}>
                {i === 0 ? <Blueprint progress={0.56} /> : <TracePlot />}
              </div>
              <figcaption>
                <span>{note}</span>
                <b className="micro">{rev}</b>
              </figcaption>
            </div>
          </figure>
        </div>
      </div>
    </section>
  )
}

export function Transfer() {
  return (
    <section className="crane-scene" data-shot="">
      <img
        loading="lazy"
        src="/media/transfer.webp"
        alt="A steel stamping die hangs from an overhead crane beside a press in a sunlit factory."
      />
      <div className="crane-text">
        <div className="micro eyebrow">The transfer</div>
        <h2>
          A familiar press.
          <br />
          <em>A different setup.</em>
        </h2>
        <a href={href('/why-change')} className="link">
          Why transfers stall <ArrowUpRight />
        </a>
      </div>
      <div className="lift-ticket micro">
        <span>D-417</span>West Plant <ArrowRight /> East Plant
      </div>
    </section>
  )
}

export function CaseFile({ open, papers, Profile }) {
  const [i, pick] = useState(1)
  const [title, date, rev, info] = papers[i]
  return (
    <section className="file-scene" data-shot="">
      <div className="file-text">
        <div className="eyebrow micro">Case TL-042 / Simulated data</div>
        <h2>
          One missing <em>page.</em>
        </h2>
        <p>
          The signed die card says Rev D. A later note mentions Rev E. Which record would you ask for?
        </p>
        <div className="record-switch" role="group" aria-label="Case documents">
          {papers.map(([name, , stamp], j) => (
            <button key={name} aria-controls="case-sheet" aria-pressed={j === i} onClick={() => pick(j)}>
              <span className="micro">0{j + 1}</span>
              <strong>{name}</strong>
              <span>{stamp}</span>
            </button>
          ))}
        </div>
        <button className="link" onClick={() => open('missing')}>
          Open the case <ArrowUpRight />
        </button>
      </div>
      <div className="case-folder">
        <div className="folder-tab micro">
          <FolderOpen /> TL-042
        </div>
        <article id="case-sheet" aria-live="polite">
          <div key={i} className="file-page">
            <div className="file-meta micro">
              <span>D-508 / P-31</span>
              <span>0{i + 1} / 03</span>
            </div>
            <h3>{title}</h3>
            <Profile kind={i} />
            <div className="file-seal">
              <span className="micro">{date}</span>
              <b>{rev}</b>
            </div>
            <p>{info}</p>
          </div>
        </article>
      </div>
    </section>
  )
}

function PressLines() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 620"
      preserveAspectRatio="xMidYMid slice"
      className="press-lines"
      fill="none"
      stroke="currentColor"
    >
      {Array.from({ length: 38 }, (_, i) => (
        <path
          key={i}
          transform={'translate(' + -7 * i + ' ' + i * 7 + ')'}
          d="M-80 330H242C480 330 403 25 684 25H907C1050 25 968 246 1195 246H1560"
        />
      ))}
    </svg>
  )
}
export function Pricing({ open }) {
  return (
    <section className="quote-scene" data-shot="">
      <PressLines />
      <div className="quote-inner">
        <div className="eyebrow micro">Pricing / Press Review</div>
        <h2>
          Start with a <em>paid comparison.</em>
        </h2>
        <div className="quote-spread">
          <article>
            <div className="micro">
              <ClipboardText />
              Pilot fee
            </div>
            <h3>By quote</h3>
            <p>
              Pick one completed program with 20 die and press pairings. We’ll agree on a fee and scoring
              rules before kickoff.
            </p>
            <button className="cta rust" onClick={() => open('pilot')}>
              Request a paid pilot <ArrowUpRight />
            </button>
          </article>
          <article>
            <div className="micro">
              <Factory />
              Proposed annual price
            </div>
            <h3>US$66,000</h3>
            <p>
              Compare review time, missed constraints and unsupported conclusions before discussing
              products, implementation and renewal terms.
            </p>
            <a href={href('/pricing')} className="link">
              Pricing details <ArrowRight />
            </a>
          </article>
        </div>
      </div>
    </section>
  )
}

export function Plant({ open }) {
  return (
    <section className="plant-scene" data-shot="">
      <figure>
        <img
          loading="lazy"
          src="/media/receiving.webp"
          alt="Illustration of two engineers studying a drawing above the factory floor."
        />
      </figure>
      <div className="plant-story">
        <div className="eyebrow micro">About ToolLanding</div>
        <h2>
          We started with the <em>receiving plant.</em>
        </h2>
        <p>When the die book and the latest setup disagree, which record should an engineer trust?</p>
        <p>
          We’re building ToolLanding to help the receiving team answer that question before the first
          trial.
        </p>
        <div className="actions">
          <button className="cta rust" onClick={() => open('demo')}>
            Request a demo <ArrowUpRight />
          </button>
          <button className="link" onClick={() => open('contact')}>
            Contact the team <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  )
}

function Cover({ index }) {
  const series = Array.from({ length: 18 }, (_, j) => j)
  return (
    <div className="manual-cover" aria-hidden="true">
      <div className="micro">
        <span className="cover-logo" />
        <span>№ 0{index + 1}</span>
      </div>
      <svg viewBox="0 0 320 170" fill="none" stroke="currentColor" strokeWidth="1.4">
        {index === 0 ? (
          series.map((j) => (
            <path key={j} transform={'translate(0 ' + j * 4.2 + ')'} d="M11 48 155 3 309 48 165 94Z" />
          ))
        ) : index === 1 ? (
          series.map((j) => (
            <path
              key={j}
              transform={'translate(' + j * 5 + ' ' + j * 2.9 + ')'}
              d="M-110 118H54C95 118 79 1 120 1H166C207 1 191 118 232 118H365"
            />
          ))
        ) : (
          <>
            {series.map((j) => (
              <ellipse
                key={j}
                cx={110 + j * 6}
                cy="85"
                rx={70 - j * 1.3}
                ry={75 - j * 0.5}
                transform={'rotate(' + j * 4 + ' ' + (110 + j * 6) + ' 85)'}
              />
            ))}
            <path d="M10 85H310M160 3V167" strokeDasharray="4 6" />
          </>
        )}
      </svg>
    </div>
  )
}

export function Guides({ standalone = false }) {
  return (
    <section className="manual-scene" data-shot="" id={standalone ? 'resources' : undefined}>
      <div className="eyebrow micro">Resources</div>
      <h2>
        For the next <em>meeting.</em>
      </h2>
      <div className="manuals">
        {[
          ['Annotated case', 'Two presses and an older trace', '/resources/two-presses'],
          ['Pilot checklist', 'Prepare the comparison', '/resources/pilot-checklist'],
          ['Evaluation', 'How to score a review', '/results'],
        ].map(([tag, title, url], i) => (
          <a key={tag} href={href(url)}>
            <Cover index={i} />
            <div>
              <span className="micro">{tag}</span>
              <h3>
                {title}
                <ArrowUpRight />
              </h3>
            </div>
          </a>
        ))}
      </div>
      <div className="manual-feedback">
        <p>Which source would you ask for next?</p>
        <a className="link" href={href('/contact?topic=feedback')}>
          Share feedback <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
