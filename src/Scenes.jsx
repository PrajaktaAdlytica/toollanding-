import { CaseFile } from './Chapters'
import { Waymark } from './Wayfinding'
import { CaretDown, UserCircle } from './icons'
import React, { useState, useEffect } from 'react'
import { ArrowRight, ArrowUpRight, ArrowUp, Pause, Play, List, X } from './icons'
import { Brand } from './Brand'
import { Trace } from './Stage'
import { href, menuGroups, cases, saveFile } from './site'

export function ChapterBar({ paused, pause }) {
  const [expanded, show] = useState(false)
  const ref = React.useRef(null)
  useEffect(() => {
    if (!expanded) return
    const close = (e) => {
      if (!ref.current?.contains(e.target)) show(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [expanded])
  return (
    <div
      ref={ref}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false)
      }}
      className={'chapters' + (expanded ? ' expanded' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && expanded) {
          show(false)
          ref.current.querySelector('button').focus()
        }
      }}
      onClick={(e) => {
        if (e.target.closest('a')) show(false)
      }}
    >
      <a href="#home" aria-label="Back to opening">
        <Brand />
      </a>
      <button
        className="jump-menu"
        aria-controls="chapter-links"
        aria-expanded={expanded}
        onClick={() => show(!expanded)}
      >
        <List aria-hidden="true" /> Chapters <CaretDown aria-hidden="true" />
      </button>
      <nav aria-label="Homepage chapters" id="chapter-links">
        {[
          ['route', 'Transfer'],
          ['products', 'Products'],
          ['workbench', 'Workbench'],
          ['solutions', 'Teams'],
          ['pilot', 'Pilot'],
          ['pricing', 'Pricing'],
          ['company', 'About'],
          ['resources', 'Resources'],
          ['faq', 'FAQ'],
        ].map(([id, n]) => (
          <a key={id} href={'#' + id}>
            <Waymark name={n} />
            {n}
          </a>
        ))}
      </nav>
      <button
        className="icon"
        onClick={() => pause(!paused)}
        aria-label={paused ? 'Resume page motion' : 'Pause page motion'}
      >
        {paused ? <Play /> : <Pause />}
      </button>
      <a className="nav-demo" href={href('/demo')}>
        Open demo <ArrowUpRight />
      </a>
    </div>
  )
}
const roads = [
  'M-30 110L169 120 241 192 346 192 423 125 791 125 965 30',
  'M-20 435L243 370 370 408 594 380 720 453 1030 464',
  'M86 -20L102 200 138 270 116 354 156 550',
  'M197 -20L203 156 260 220 279 352 306 530',
  'M614 -30L603 135 626 203 693 270 697 409 644 550',
  'M847 -30L824 89 875 211 853 369 879 550',
  'M-10 210L210 243 375 212 498 275 725 282 878 211 990 236',
  'M-30 336L266 324 351 278 544 305 720 349 1040 316',
]
const routes = [
  'M165 318L264 318Q274 318 285 309L350 254Q362 245 375 245H561Q580 245 594 232L661 170Q669 162 685 162H805',
  'M406 93L406 181Q406 194 419 194H535Q549 194 562 204L591 228Q596 234 605 225L661 170Q669 162 685 162H805',
]
const hills = Array.from({ length: 32 }, (_, i) => {
  let r = 25 + i * 9
  return (
    Array.from({ length: 101 }, (_, k) => {
      let t = (k * Math.PI) / 50
      let z =
        r *
        (1 +
          0.13 * Math.sin(4 * t + i * 0.04) +
          0.08 * Math.sin(t * 7) +
          0.05 * Math.sin(11 * t + i * 0.1))
      return (k ? 'L' : 'M') + (Math.cos(t) * z).toFixed(1) + ' ' + (Math.sin(t) * z * 0.71).toFixed(1)
    }).join('') + 'Z'
  )
})
function Geography({ n }) {
  return (
    <svg className="map-ink" viewBox="0 0 960 510" fill="none" aria-hidden="true">
      <defs>
        <pattern
          id="plat"
          patternUnits="userSpaceOnUse"
          width="52"
          height="39"
          patternTransform="rotate(-11)"
        >
          <path d="M0 0H52V39H0Z M0 15H52 M19 0V39 M37 15V39" stroke="#526964" strokeWidth=".65" />
          <path d="M1 17h15v19H1zM23 17h10v9H23zM22 3h27v9H22z" fill="#5e756c" opacity=".3" />
        </pattern>
        <pattern id="ticks" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M30 26v8M26 30h8" stroke="#bed5c2" opacity=".44" />
        </pattern>
      </defs>
      <rect width="960" height="510" fill="#142e30" />
      <g stroke="#6a9687" opacity=".45" strokeWidth=".65">
        {[
          [68, 56],
          [491, 506],
          [927, 260],
        ].map(([x, y], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + i * 40 + ')'}>
            {hills.map((d, j) => (
              <path key={j} d={d} />
            ))}
          </g>
        ))}
      </g>
      <path
        d="M-10 217L164 131 303 203 309 352 175 428 -10 379ZM600 130L735 10 991 19 951 304 719 314 578 196ZM327 86L449 18 494 163 358 195Z"
        fill="url(#plat)"
      />
      <path
        d="M589 -25C533 97 481 63 516 146S463 259 416 311 414 415 309 432 290 472 280 540"
        stroke="#0b1e23"
        strokeWidth="30"
      />
      <path
        d="M589 -25C533 97 481 63 516 146S463 259 416 311 414 415 309 432 290 472 280 540"
        stroke="#528187"
        strokeWidth="19"
      />
      <g stroke="#acc7b4" strokeWidth="1.25" opacity=".5">
        {roads.map((d, i) => (
          <path d={d} key={i} />
        ))}
      </g>
      <rect width="960" height="510" fill="url(#ticks)" />
      <g key={n} strokeLinecap="round">
        <path d={routes[n]} stroke="#142828" strokeWidth="12" />
        <path d={routes[n]} stroke="#fff0cc" strokeDasharray="2 9" strokeWidth="3" />
        <path d={routes[n]} className="draw-route" pathLength="1" stroke="#ffae77" strokeWidth="5" />
      </g>
      {[
        [165, 318],
        [406, 93],
        [805, 162],
      ].map(([x, y], i) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ')'} opacity={i === n || i === 2 ? 1 : 0.58}>
          <circle r="21" stroke="#fff2da" />
          <circle r="11" fill={i === 2 ? '#ff9658' : '#fff2da'} stroke="#1c3535" strokeWidth="5" />
        </g>
      ))}
    </svg>
  )
}
export function MapScene({ n, pick }) {
  const c = cases[n]
  return (
    <section className="transfer-map" data-shot="">
      <div className="map-title">
        <div className="eyebrow micro">Plant transfers</div>
        <h2>
          The die arrived.
          <br />
          <em>What came with it?</em>
        </h2>
        <p>
          Follow a die to the receiving plant. Check which records made the trip and which ones the
          sending team still owes.
        </p>
        <div className="routes">
          {cases.map((d, i) => (
            <button key={d.die} aria-pressed={i === n} onClick={() => pick(i)}>
              <span className="micro">{d.die}</span>
              {d.from} to East <ArrowRight />
            </button>
          ))}
        </div>
      </div>
      <div className="map-board">
        <div className="cartography">
          <Geography n={n} />
          <b className="west">West Plant</b>
          <b className="north">North Plant</b>
          <b className="east">East Plant</b>
          <span className="compass micro">N ↑</span>
        </div>
        <div key={n} className="manifest enter" aria-live="polite">
          <span className="micro">
            {c.id} / {c.die}
          </span>
          <p>{c.need}</p>
          <a href="#workbench" aria-label={'Inspect ' + c.id}>
            <ArrowUpRight />
          </a>
        </div>
        <div className="micro map-meta">Illustrative map · Simulated data</div>
      </div>
    </section>
  )
}
export function Flow({ open, detail = false }) {
  const [i, set] = useState(0)
  const flow = [
    [
      'Source',
      'A signed die card identifies Rev C. Read the original passage and keep the handwritten adjustment unverified.',
    ],
    [
      'Cycle history',
      'The P-22 trace names Rev B. Ask for a comparable cycle that references the current setup.',
    ],
    [
      'Engineering limits',
      'The receiving plant must confirm the applicable limits and identify who can assess the pairing.',
    ],
    [
      'Engineer review',
      'A reviewer can flag a missing record. Only an authorized engineer can decide compatibility and approve a trial.',
    ],
  ]
  return (
    <section className="block flow" data-shot="" id={detail ? 'capabilities' : undefined}>
      <div>
        <div className="eyebrow micro">Platform / D-417</div>
        <h2>
          Follow the
          <br />
          <em>evidence.</em>
        </h2>
        <a className="link" href={href(detail ? '/trust' : '/platform')}>
          {detail ? 'Record permissions' : 'Explore the platform'} <ArrowUpRight />
        </a>
      </div>
      <div className="diagram">
        <div className="paths">
          <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M80 100 C195 100 155 37 256 37 H350 C455 37 400 100 523 100 M80 100 C195 100 155 163 256 163H350 C455 163 400 100 523 100"
              stroke="#879994"
              fill="none"
              strokeWidth="1.5"
            />
            <path
              className="signal"
              d={
                i === 2
                  ? 'M80 100C195 100 155 163 256 163H350C455 163 400 100 523 100'
                  : 'M80 100C195 100 155 37 256 37H350C455 37 400 100 523 100'
              }
              fill="none"
              stroke="#ad4317"
              strokeWidth="3"
              strokeDasharray="27 500"
            />
          </svg>
          {flow.map(([t], j) => (
            <button key={t} onClick={() => set(j)} aria-pressed={i === j}>
              {t}
            </button>
          ))}
        </div>
        <div className="diagram-note" key={i} aria-live="polite">
          <span className="micro">0{i + 1} / 04</span>
          <p>{flow[i][1]}</p>
        </div>
        <button className="link" onClick={() => open('review')}>
          Inspect the finding <ArrowRight />
        </button>
        <span className="micro">Demo · Simulated data</span>
      </div>
    </section>
  )
}
export function Bench({ n, pick, session, open, reset, full = false }) {
  const c = cases[n]
  const [view, set] = useState(0)
  const [confirm, request] = useState(false)
  useEffect(() => {
    set(0)
  }, [n])

  const notes = n
    ? session.missing
      ? 'Missing records acknowledged'
      : 'Signed page needed'
    : session.read
      ? 'Date discrepancy reviewed'
      : 'Review the date discrepancy'
  const summary = [
    'ToolLanding / DEMO · SIMULATED DATA',
    c.id + ' · ' + c.die + ' · ' + c.from + ' to East · June 2025',
    c.reviewer + ' / ' + c.press,
    ...c.files.map((row) => row.join('  /  ')),
    notes,
    c.need,
    n || session.request ? 'Follow-up assigned to Jo Ellis.' : 'Evidence request not yet recorded.',
    'Engineering limits pending. No trial authorization.',
  ].join('\n')
  return (
    <section
      data-shot=""
      id={full ? 'workbench' : undefined}
      className={'bench block' + (full ? ' full' : '')}
    >
      <div className="bench-top">
        <div>
          <div className="eyebrow micro">Press Review / Research preview</div>
          <h2>
            What stays <em>open?</em>
          </h2>
        </div>
        <span className="micro">Demo · Simulated data</span>
      </div>
      <div className="workspace">
        <aside>
          <div className="micro review-queue">
            <img width="18" height="20" src="/die-fit.svg" alt="" /> Review queue / 02
          </div>
          {cases.map((d, j) => (
            <button
              aria-pressed={j === n}
              key={d.id}
              onClick={() => {
                pick(j)
                set(0)
              }}
            >
              <span className="micro">
                {d.id} &nbsp; / &nbsp; {d.die}
              </span>
              <strong>{d.name}</strong>
              <span>{d.reviewer}</span>
            </button>
          ))}
        </aside>
        <div className="work-body">
          <div className="work-nav">
            {['Comparison', 'Sources', 'History', 'Export'].map((label, j) => (
              <button key={j} onClick={() => set(j)} aria-pressed={view === j}>
                {label}
              </button>
            ))}
          </div>
          <div className="work-panel enter" key={n + '-' + view}>
            {view === 0 ? (
              <>
                <div className="work-title">
                  <span>
                    {c.die} &nbsp; / &nbsp; {c.press}
                  </span>
                  <span className="micro">June 2025</span>
                </div>
                {!n ? (
                  <Trace small />
                ) : (
                  <div className="absence">
                    <div className="paper-icon">?</div>
                    <div>
                      <b>No cycle available for Rev E</b>
                      <p>The index points to a missing attachment.</p>
                    </div>
                  </div>
                )}
                <p>{c.need}</p>
              </>
            ) : view === 1 ? (
              <>
                <h3>Source register</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Document</th>
                      <th>Record</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.files.map((row) => (
                      <tr key={row[0]}>
                        {row.map((v) => (
                          <td key={v}>{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : view === 2 ? (
              <>
                <h3>Decision history</h3>
                <p>
                  {c.reviewer} · {c.id} · June 2025
                </p>
                <ul>
                  <li>
                    {n
                      ? 'Alex noted the unsigned Rev E reference.'
                      : 'Maya confirmed the signed Rev C card.'}
                  </li>
                  <li>
                    {n
                      ? 'Jo Ellis requested both missing records.'
                      : 'P-22 was flagged for an older trace.'}
                  </li>
                  {session.history
                    .filter((e) => e.id === n)
                    .map((e, j) => (
                      <li key={j}>{e.text}</li>
                    ))}
                </ul>
              </>
            ) : (
              <>
                <h3>Review summary</h3>
                <pre>{summary}</pre>
                <button className="link" onClick={() => saveFile(c.id + '-review.txt', summary)}>
                  Download summary <ArrowUpRight />
                </button>
              </>
            )}
          </div>
          <div className="work-bottom">
            <div>
              <b>{notes}</b>
              <p>
                {session.request || n ? 'Jo Ellis owns the follow-up. ' : ''}Engineering limits pending.
              </p>
            </div>
            <button className="cta rust" onClick={() => open(n ? 'missing' : 'review')}>
              Review case <ArrowRight />
            </button>
          </div>
        </div>
      </div>
      <div className="bench-bottom">
        <p>Only authorized engineers can approve a trial.</p>
        <button className="link" onClick={() => open('demo')}>
          Request a guided demo <ArrowUpRight />
        </button>
      </div>
      {full ? (
        <div
          className="side-check"
          onKeyDown={(e) => {
            if (e.key === 'Escape') request(false)
          }}
        >
          {confirm ? (
            <div className="actions">
              <b>Clear both demo histories?</b>
              <button
                className="link"
                onClick={() => {
                  reset()
                  set(0)
                  request(false)
                }}
              >
                Reset both cases
              </button>
              <button className="link" onClick={() => request(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="link" onClick={() => request(true)}>
              Reset demo
            </button>
          )}
        </div>
      ) : (
        <Comparison />
      )}
    </section>
  )
}

export function PilotSteps({ standalone = false }) {
  const [i, set] = useState(0)
  const phases = [
    ['Scope', 'Choose one completed transfer and identify the engineer who reviewed it.'],
    ['Prepare', 'Freeze the records available on the decision date. Keep the final outcome separate.'],
    [
      'Compare',
      'Use the same 20 pairings for both reviews. Track time, missed constraints and unsupported suggestions.',
    ],
    ['Review', 'Ask the named reviewer to explain differences and record what remains unresolved.'],
  ]
  return (
    <section className="pilot-steps block" data-shot="" id={standalone ? 'pilot' : undefined}>
      <div className="pilot-sample">
        <div className="micro">Proposed sample / 20 pairings</div>
        <div className="slots" aria-hidden="true">
          {Array.from({ length: 20 }, (_, j) => (
            <i key={j} style={{ '--i': j }}>
              {String(j + 1).padStart(2, '0')}
            </i>
          ))}
        </div>
      </div>
      <div>
        <div className="eyebrow micro">The pilot</div>
        <h2>
          One program.
          <br />
          <em>Two reviews.</em>
        </h2>
        <div className="phases">
          {phases.map(([l], j) => (
            <button key={j} aria-pressed={j === i} onClick={() => set(j)}>
              {l}
            </button>
          ))}
        </div>
        <p className="enter" key={i}>
          {phases[i][1]}
        </p>
        <a className="link" href={href('/results')}>
          See the scorecard <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
export { Guides as Library } from './Chapters'
export function Horizon() {
  return (
    <div data-shot="" className="horizon">
      <img loading="lazy" src="/media/horizon.webp" alt="" />
      <div>
        <h2>
          Which press
          <br />
          would you <em>check?</em>
        </h2>
        <a href={href('/demo')} className="cta">
          Explore the demo <ArrowRight />
        </a>
      </div>
    </div>
  )
}
export function Footer({ showHorizon }) {
  return (
    <footer>
      {showHorizon && <Horizon />}
      <div className="site-end">
        <a href={href('/')}>
          <Brand />
        </a>
        {menuGroups.map(([group, links]) => (
          <div key={group}>
            <b className="micro">
              <Waymark name={group} />
              {group}
            </b>
            {links.map(([title, path]) => (
              <a key={title} href={href(path)}>
                {title}
              </a>
            ))}
          </div>
        ))}
      </div>
      <div className="base-line">
        <span>© 2026 ToolLanding</span>
        <a href={href('/sign-in')}>
          <UserCircle aria-hidden="true" />
          Sign in <ArrowUpRight />
        </a>
        <button onClick={() => window.scrollTo({ top: 0 })}>
          Back to top <ArrowUp />
        </button>
      </div>
    </footer>
  )
}

// A dimensioned line study, kept separate from the operational data.
function Profile({ kind }) {
  return (
    <svg
      className="profile"
      viewBox="0 0 300 128"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      <path opacity=".45" strokeDasharray="7 4 1 4" d="M0 68H300M150 0V128" />
      {kind === 0 ? (
        <>
          <path d="M28 87H69Q77 87 81 80L96 45Q99 39 107 39H193Q201 39 204 45L219 80Q223 87 231 87H272V94H230Q216 94 212 84L198 50Q196 46 190 46H110Q104 46 102 50L88 84Q84 94 70 94H28Z" />
          <path d="M28 78V14M272 78V14M27 21H273M22 26l11-11m233 11 11-11M100 54v65M200 54v65M100 112h100m-105 5 10-10m90 10 10-10" />
        </>
      ) : kind === 1 ? (
        <>
          <path d="M42 18H258V111H42ZM49 24H251V105H49Z" />
          <rect x="86" y="36" width="128" height="58" rx="17" />
          <rect x="92" y="42" width="116" height="46" rx="12" />
          {[61, 239].map((x) => [35, 94].map((y) => <circle key={x + y} cx={x} cy={y} r="5" />))}
          <path d="M25 18V111M20 18H37M20 111H37M264 18H280M264 111H280M275 18V111" />
        </>
      ) : (
        <>
          <rect x="62" y="13" width="176" height="101" strokeDasharray="5 5" />
          <path d="M125 64h50M150 39v50" />
        </>
      )}
    </svg>
  )
}
const papers = [
  ['Die card', 'DC-508 · 21 Feb', 'Rev D', 'The last signed card confirms the earlier setup.'],
  [
    'Revision note',
    'RN-508 · 03 May',
    'Rev E',
    'The note references a change. The signed page is still outstanding.',
  ],
  [
    'Trial index',
    '17 May · P-31',
    'Missing',
    'The index lists an attachment that never arrived. Jo Ellis owns the request.',
  ],
]
export function Archive({ open }) {
  return <CaseFile open={open} Profile={Profile} papers={papers} />
}
export function Comparison() {
  const [expanded, toggle] = useState(false)
  return (
    <div className="side-check">
      <button className="link" aria-expanded={expanded} onClick={() => toggle(!expanded)}>
        {expanded ? 'Hide workflow comparison' : 'Compare with a manual review'} <ArrowRight />
      </button>
      {expanded && (
        <div className="enter">
          <table>
            <thead>
              <tr>
                <th>Question</th>
                <th>Manual review</th>
                <th>Press Review</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Which card applies?</td>
                <td>Compare the die book with revision notes.</td>
                <td>Check the signed card beside the extracted revision.</td>
              </tr>
              <tr>
                <td>Is the trace current?</td>
                <td>Search the archive for dates across files.</td>
                <td>Inspect the date and the revision it names together.</td>
              </tr>
              <tr>
                <td>Who follows up?</td>
                <td>Ask the previous shift.</td>
                <td>Look up the owner of the open request.</td>
              </tr>
            </tbody>
          </table>
          <a className="link" href={href('/trust')}>
            Who can release records? <ArrowUpRight />
          </a>
        </div>
      )}
    </div>
  )
}
