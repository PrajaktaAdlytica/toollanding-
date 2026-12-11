import { Team } from "./Team";
import { Brand } from './Brand'
import { Desk, Transfer, Pricing, Plant } from './Chapters'
import { Shot } from './Shot'
import { ProductFilm } from './Blueprint'
import {
  Archive,
  Bench,
  ChapterBar,
  MapScene,
  Flow,
  PilotSteps,
  Library,
  Horizon,
  Footer,
} from './Scenes'
import { address, href, offline, items, cases } from './site'
import { useFilm } from './film'
import { Page, pageTitle } from './Pages'
import React, { useEffect, useRef, useState } from 'react'
import { Stage, Trace, records } from './Stage.jsx'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Plus,
  Check,
  X,
  Warning,
  DownloadSimple,
} from './icons.jsx'

const roles = [
  [
    'Press engineer',
    'Check which cycles belong to the current setup before comparing the presses.',
    'The two curves looked almost identical. The first thing I checked was the date on the trace. That’s where I saw it was still Rev B.',
  ],
  [
    'Tooling engineer',
    'Reconstruct the die history from signed cards, setup changes and handwritten adjustments.',
    'I’d keep that pencil note in the file. I want the next engineer to see it, even if we haven’t worked out who wrote it.',
  ],
  [
    'Transfer coordinator',
    'Carry the owner, source and next step for every open request into the shift handoff.',
    'At shift change I need two things. What are we waiting for, and who’s chasing it? I’d put those at the top of the handoff.',
  ],
  [
    'Operations director',
    'Compare completed transfers against the current process and account for missed constraints.',
    'I’d start with the transfers that divided the room. Show me which constraints each review caught and which ones we both missed.',
  ],
]
const questions = [
  [
    'Can we use exports from our existing systems?',
    'Yes. Start with a list of your die cards, equipment registers and cycle exports. We’ll agree on formats, revision identifiers and permissions before selecting a sample.',
  ],
  [
    'What if the trial history is incomplete?',
    'Flag the missing source, assign an owner and keep the question open. The evaluation records which cases could be compared.',
  ],
  [
    'Can a curve match approve a press?',
    'Only authorized engineers can approve compatibility and trials. Similar curves are historical evidence. The receiving plant still needs to check the current revision and engineering limits.',
  ],
  [
    'Who should join the first conversation?',
    'Bring the engineer who reviews transferred dies and someone who knows the source records. Include the budget owner and data owner when agreeing on a paid comparison.',
  ],
  [
    'How is a pilot priced?',
    'The pilot fee depends on the records and review work involved. We agree on the scope, scoring rules and fee before the comparison starts.',
  ],
]

function Teams() {
  const [n, pick] = useState(0)
  return (
    <>
      <Shot id="solutions">
        <div className="team-top" data-shot="">
          <figure className="crew">
            <img
              loading="lazy"
              src="/media/team.webp"
              alt="Illustration of two engineers reviewing a drawing in a stamping plant."
            />
            <figcaption className="micro" key={n}>
              {
                [
                  'P-22 / Cycle date',
                  'DC-417 / Signed page',
                  'TL-042 / Missing file',
                  'Pilot / 20 pairings',
                ][n]
              }{' '}
              · Illustration
            </figcaption>
          </figure>
          <div className="team-copy">
            <div className="micro eyebrow">Teams</div>
            <h2>
              Who checks
              <br />
              what?
            </h2>
            <div className="role-list">
              {roles.map(([role, body], i) => (
                <div key={role}>
                  <button aria-expanded={i === n} onClick={() => pick(i)}>
                    {role}
                    <ArrowRight />
                  </button>
                  {n === i && <p className="enter">{body}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Shot>
      <Shot id="reviews">
        <div className="reviews" data-shot="">
          <div className="micro eyebrow">Review perspectives</div>
          <div key={n} className="quote enter" aria-live="polite">
            <blockquote>“{roles[n][2]}”</blockquote>
            <span>Fictional review · {roles[n][0]}</span>
          </div>
          <div className="pager">
            <button className="icon" onClick={() => pick((n + 3) % 4)} aria-label="Previous review">
              <ArrowLeft />
            </button>
            <span className="micro">0{n + 1} / 04</span>
            <button className="icon" onClick={() => pick((n + 1) % 4)} aria-label="Next review">
              <ArrowRight />
            </button>
          </div>
        </div>
      </Shot>
    </>
  )
}
function Closing({ open }) {
  return (
    <>
      <Shot id="pilot">
        <PilotSteps />
      </Shot>
      <Shot id="pricing">
        <Pricing open={open} />
      </Shot>
      <Shot id="company">
        <Plant open={open} />
      </Shot>
      <Shot id="resources">
        <Library />
      </Shot>
      <Shot id="faq">
        <section data-shot="" className="faq block">
          <div>
            <div className="micro eyebrow">FAQ</div>
            <h2>Questions</h2>
          </div>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </Shot>
    </>
  )
}
function download(name, body) {
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
function Review({ start, session, change }) {
  const [candidate, pick] = useState(start)
  const current = records[candidate],
    old = candidate === 1
  const summary =
    'D-417 · East Plant · DEMO · SIMULATED DATA\nSigned card DC-417 Rev C · 12 June 2025\nP-14 · Rev C · 19 June 2025\nP-22 · Rev B · 18 April 2025\nFinding ' +
    (session.read ? 'reviewed' : 'unreviewed') +
    '\nP-22 needs new evidence. ' +
    (session.request ? 'Jo Ellis owns the follow-up.' : '') +
    '\nEngineering limits require separate review. No trial authorization.'
  return (
    <>
      <div className="micro eyebrow">Research preview · Demo · Simulated data</div>
      <h2 id="dialog-title">Press Review</h2>
      <p className="subtle">D-417 &nbsp; / &nbsp; West Plant to East Plant &nbsp; / &nbsp; June 2025</p>
      <div className="switcher">
        {records.map(({ id }, i) => (
          <button key={id} aria-pressed={i === candidate} onClick={() => pick(i)}>
            {id}
            {i === 1 && <Warning />}
          </button>
        ))}
      </div>
      <div className="finding" key={candidate} aria-live="polite">
        <h3>{old ? 'The trace predates Rev C.' : 'The record names Rev C.'}</h3>
        <p>
          {old
            ? 'P-22’s April cycle belongs to Rev B. Request a trace for the signed June revision or an assessment from an authorized engineer.'
            : 'The June 19 record links P-14 to the signed revision. An engineer still needs to check the receiving press limits.'}
        </p>
        <div className="record-row">
          <strong>Signed die card</strong>
          <span>12 Jun</span>
          <b>Rev C</b>
        </div>
        <div className="record-row">
          <strong>{current.id} cycle</strong>
          <span>{current.date}</span>
          <b>{current.rev}</b>
        </div>
        <details>
          <summary>
            Read original excerpts <Plus />
          </summary>
          <p>
            <b>DC-417 · p. 2</b>
            <br />
            “Setup record revised. Use sheet C for subsequent review.”
          </p>
          <p>
            {old ? (
              <>
                <b>LT-22 · header</b>
                <br />
                “D-417 · Rev B · P-22 · Archived cycle.”
              </>
            ) : (
              <>
                <b>PR-14 · row 7</b>
                <br />
                “D-417 · Rev C · P-14 · cycle attached.”
              </>
            )}
          </p>
        </details>
      </div>
      <Trace small />
      <p className="limits">
        Historical context only. Engineering limits are pending. Only an authorized engineer can approve
        a trial.
      </p>
      <div className="review-actions">
        {old ? (
          <>
            <button
              className="cta rust"
              disabled={session.request}
              onClick={() => change({ ...session, request: true })}
            >
              {session.request ? 'Evidence requested' : 'Request evidence'}{' '}
              {session.request ? <Check /> : <ArrowRight />}
            </button>
            <button className="link" onClick={() => change({ ...session, read: !session.read })}>
              {session.read ? 'Reopen finding' : 'Mark finding reviewed'}
            </button>
          </>
        ) : (
          <button className="cta rust" onClick={() => pick(1)}>
            Compare P-22 <ArrowRight />
          </button>
        )}
      </div>
      {old && (
        <p role="status" className="limits">
          {session.request ? 'Jo Ellis owns the open request. Saved in the demo only. ' : ''}
          {session.read ? 'Finding reviewed. P-22 still needs evidence.' : ''}
        </p>
      )}
      <button className="link" onClick={() => download('D-417-press-review.txt', summary)}>
        Save review summary <DownloadSimple />
      </button>
    </>
  )
}
function Inquiry({ type, close }) {
  const query = address().query
  const topics = {
    transfer: 'Transfer question',
    partner: 'Press service partnership',
    pricing: 'Pricing',
    records: 'Record access',
    feedback: 'Demo feedback',
    access: 'Workspace help',
    privacy: 'Privacy',
    other: 'Other',
  }
  const [topic, setTopic] = useState(
    Object.hasOwn(topics, query.get('topic')) ? query.get('topic') : 'transfer',
  )

  const [draft, setDraft] = useState('')
  const title = { pilot: 'Request a paid pilot', demo: 'Request a demo', contact: 'Contact the team' }[
    type
  ]
  function submit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    if (!String(form.get('Message')).trim()) {
      e.currentTarget.elements.Message.setCustomValidity('Enter a short description.')
      e.currentTarget.reportValidity()
      return
    }
    setDraft(title + '\n\n' + [...form.entries()].map(([k, v]) => k + ': ' + v).join('\n'))
  }
  return (
    <>
      <Brand light />
      <div className="micro eyebrow">{type === 'pilot' ? 'Evaluation' : 'Contact'}</div>
      <h2 id="dialog-title">{title}</h2>
      <p>
        {type === 'pilot'
          ? 'Tell us about one completed transfer. We’ll agree on the scope and fee before kickoff.'
          : 'Tell us what your receiving team would like to review.'}
      </p>
      <p className="notice">
        This form prepares a draft on your device. Nothing is sent.
      </p>
      <form onSubmit={submit} hidden={!!draft}>
        {type === 'demo' && (
          <label>
            Product
            <select name="Product" defaultValue={query.get('product') || 'suite'}>
              <option value="suite">Full platform</option>
              {items.map(([t, id]) => (
                <option key={id} value={id}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
        {type === 'contact' && (
          <label>
            Topic
            <select name="Topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
              {Object.entries(topics).map(([k, t]) => (
                <option key={k} value={k}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
        {type === 'pilot' && (
          <label>
            Available records
            <input name="Records" required placeholder="Die cards, trace exports or unsure" />
          </label>
        )}
        <label>
          Name
          <input name="Name" required maxLength={100} autoComplete="name" pattern=".*\S.*" />
        </label>
        <label>
          Work email
          <input name="Email" type="email" required autoComplete="email" />
        </label>
        <label>
          Company
          <input
            name="Company"
            required={!['feedback', 'privacy'].includes(topic)}
            maxLength={120}
            autoComplete="organization"
            pattern=".*\S.*"
          />
        </label>
        <label>
          {type === 'pilot' ? 'What did your team transfer?' : 'What would you like to discuss?'}
          <textarea
            onInput={(e) => e.currentTarget.setCustomValidity('')}
            name="Message"
            maxLength={1500}
            rows="3"
            required
          />
        </label>
        <small>
          Leave out confidential records and part drawings. <a href={href('/privacy')}>Privacy</a>
        </small>
        <button className="cta rust" type="submit">
          Prepare request <ArrowRight />
        </button>
      </form>
      {draft && (
        <div aria-live="polite">
          <h3>Draft ready</h3>
          <pre>{draft}</pre>
          <div className="actions">
            <button className="cta rust" onClick={() => download('ToolLanding-request.txt', draft)}>
              Download draft <DownloadSimple />
            </button>
            <button className="link" onClick={() => setDraft('')}>
              Edit
            </button>
            <button className="link" onClick={close}>
              Done
            </button>
          </div>
        </div>
      )}
    </>
  )
}
function Missing({ session, change }) {
  return (
    <>
      <div className="eyebrow micro">TL-042 · Demo · Simulated data</div>
      <h2 id="dialog-title">Where is Rev E?</h2>
      <p>North Plant → East Plant · D-508 / P-31</p>
      {cases[1].files.map(([date, name, value]) => (
        <div className="missing-row" key={date}>
          <b>
            {date} · {name}
          </b>
          <span>{value}</span>
        </div>
      ))}
      <p>
        Alex Rao found a reference to Rev E, but the last signed card names Rev D. Jo Ellis has requested
        the signed page and trial attachment.
      </p>
      <button
        className="cta rust"
        disabled={session.missing}
        onClick={() => change({ ...session, missing: true })}
      >
        {session.missing ? 'Gap acknowledged' : 'Keep unresolved'} <Check />
      </button>
      <p className="notice" role="status">
        {session.missing ? 'Saved in this demo. ' : ''}TL-042 remains open. Both records are needed
        before review.
      </p>
    </>
  )
}
function Signin() {
  return (
    <>
      <Brand light />
      <div className="micro eyebrow">Sample workspace</div>
      <h2 id="dialog-title">Sign in</h2>
      <p>This preview uses a fictional reviewer. Live account access is unavailable.</p>
      <label>
        Work email
        <input type="email" value="maya.chen@example.com" readOnly />
      </label>
      <p className="notice">East Plant · Press Review · Simulated data</p>
      <div className="actions">
        <a className="cta rust" href={href('/demo')}>
          Continue as sample reviewer <ArrowRight />
        </a>
        <a className="link" href={href('/contact?topic=access')}>
          Workspace help <ArrowUpRight />
        </a>
      </div>
    </>
  )
}
function Dialog({ modal, close, open, session, change }) {
  const ref = useRef()
  useLayoutEffectOnce(ref)
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      className={modal.type}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="sheet">
        <button className="icon close" aria-label="Close dialog" onClick={close}>
          <X />
        </button>
        {modal.type === 'review' ? (
          <Review start={modal.press} session={session} change={change} />
        ) : modal.type === 'missing' ? (
          <Missing session={session} change={change} />
        ) : modal.type === 'signin' ? (
          <Signin />
        ) : (
          <Inquiry type={modal.type} close={close} />
        )}
      </div>
    </dialog>
  )
}
function useLayoutEffectOnce(ref) {
  useEffect(() => {
    const el = ref.current,
      focus = document.activeElement
    el.showModal()
    document.documentElement.classList.add('modal-open')
    return () => {
      el.close()
      document.documentElement.classList.remove('modal-open')
      focus?.focus({ preventScroll: true })
    }
  }, [ref])
}
const empty = { read: false, request: false, missing: false, history: [] }
export function App() {
  const [url, navigate] = useState(address)
  const [modal, set] = useState(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [session, save] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('tl-demo')) || empty
    } catch {
      return empty
    }
  })
  const [n, pick] = useState(url.query.get('case') === 'TL-042' ? 1 : 0)
  function change(next) {
    const isMissing = next.missing !== session.missing
    const text = isMissing
      ? 'Alex kept the case unresolved.'
      : next.request !== session.request
        ? 'Jo assigned to collect the Rev C evidence.'
        : next.read
          ? 'Maya reviewed the date discrepancy.'
          : 'Maya reopened the finding.'
    const data = { ...next, history: [...session.history, { text, id: isMissing ? 1 : 0 }] }
    save(data)
    try {
      sessionStorage.setItem('tl-demo', JSON.stringify(data))
    } catch {}
  }
  const open = (type, press = 1) => set({ type, press }),
    close = () => set(null)
  useEffect(() => {
    function route() {
      if (offline && location.hash.startsWith('#/')) {
        set(null)
        navigate(address())
      }
    }
    addEventListener('hashchange', route)
    return () => removeEventListener('hashchange', route)
  }, [])
  useEffect(() => {
    document.title = 'ToolLanding — ' + pageTitle(url.path)
    if (url.path === '/demo') pick(url.query.get('case') === 'TL-042' ? 1 : 0)
    const target = document.getElementById(url.section)
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else if (offline && location.hash.startsWith('#/')) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [url])
  useFilm(url.path, paused)
  function reset() {
    try {
      sessionStorage.removeItem('tl-demo')
    } catch {}
    save(empty)
    pick(0)
  }
  const bench = { n, pick, session, open, reset }

  return (
    <div className={paused ? 'site no-motion' : 'site'}>
      {url.path === '/' && (
        <a className="skip" href="#source">
          Skip to the records
        </a>
      )}
      <main key={url.path} className={url.path === '/' ? 'homepage' : 'inside'}>
        {url.path === '/' ? (
          <>
            <Stage open={open} paused={paused} setPaused={setPaused} />
            <Desk open={open} />
            <div className="reel">
              <div className="screen-size" aria-hidden="true" />
              <ChapterBar paused={paused} pause={setPaused} />
              <Shot id="route">
                <MapScene n={n} pick={pick} />
              </Shot>
              <Shot id="steel">
                <Transfer />
              </Shot>
              <Shot id="capabilities">
                <Flow open={open} />
              </Shot>
              <ProductFilm paused={paused} />
              <Shot id="workbench">
                <Bench {...bench} />
              </Shot>
              <Teams />
              <Shot id="case-study">
                <Archive open={open} />
              </Shot>
              <Closing open={open} />
              <Shot id="outlook">
                <Horizon />
              </Shot>
            </div>
            <Team showPageLink />
          </>
        ) : url.path === "/team" ? (
          <Team standalone />
        ) : (
          <Page
            path={url.path}
            open={open}
            bench={bench}
            Inquiry={Inquiry}
            Signin={Signin}
            paused={paused}
          />
        )}
      </main>
      <Footer showHorizon={url.path !== '/'} />
      {modal && (
        <Dialog
          key={modal.type}
          modal={modal}
          close={close}
          open={open}
          session={session}
          change={change}
        />
      )}
    </div>
  )
}
