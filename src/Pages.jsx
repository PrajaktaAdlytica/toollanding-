import { Team } from "./Team";
import React, { useState, useEffect } from 'react'
import { Header, Trace } from './Stage'
import { ArrowUpRight, ArrowRight } from './icons'
import { href, items } from './site'
import { Blueprint } from './Blueprint'
import { PilotSteps, Flow, Bench, Library } from './Scenes'
import { Waymark } from './Wayfinding'
import copy from './editorial.json'

export const labels = {
  '/': 'Press review for transferred dies',
  '/request-demo': 'Request a demo',
  '/contact': 'Contact',
  '/sign-in': 'Sign in',
  '/demo': 'Press Review workspace',
}
export const pageTitle = (path) => labels[path] || copy[path]?.label || 'Page not found'
// Each image frames a different point in the transfer, from the loading bay to the signed record.
const artwork = {
  '/why-change': '/media/transfer.webp',
  '/solutions': '/media/receiving.webp',
  '/solutions/plant-relocation': '/media/transfer.webp',
  '/solutions/toolroom-handoff': '/media/team.webp',
  '/about': '/media/team.webp',
  '/resources': '/media/desk-clean.webp',
  '/resources/pilot-checklist': '/media/receiving.webp',
  '/trust': '/media/desk-clean.webp',
  '/results': '/media/desk-clean.webp',
  '/pilot': '/media/factory-clean.webp',
  '/pricing': '/media/first-light.webp',
}
const workflows = ['Plant relocation', 'Engineering review', 'Toolroom handoff']
function Headline({ title }) {
  const words = title.split(' ')
  const accent = words.splice(words.at(-1).length > 9 ? -1 : -2)
  return (
    <h1>
      {words.join(' ')} <em>{accent.join(' ')}</em>
    </h1>
  )
}
function sectionsFor(path, rows) {
  return rows.map(([label, body], i) => {
    const id =
      label === 'Records and system fit'
        ? 'records'
        : path === '/about' && i === 2
          ? 'review-context'
          : path === '/results' && i === 1
            ? 'feedback'
            : 'part-' + (i + 1)
    const [prefix, subject, note] = label.split(' · ')
    const title = subject || label || (id === 'review-context' ? 'Who’s at the table?' : 'Using the preview')
    const category = subject
      ? [prefix, note].filter(Boolean).join(' / ')
      : path === '/solutions'
        ? workflows[i]
        : null
    const icon =
      path === '/products'
        ? items[i]?.[0]
        : path === '/pricing' && subject
          ? i === 0
            ? 'Paid pilot'
            : 'Pricing'
          : category
    return { id, title, category, icon, body }
  })
}
function Checklist({ rows }) {
  const [done, set] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('pilot-list') || '[]')
    } catch {
      return []
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem('pilot-list', JSON.stringify(done))
    } catch {}
  }, [done])
  return (
    <div className="checklist">
      <div className="micro" role="status">
        {done.length} of {rows.length} prepared
        <progress max={rows.length} value={done.length} aria-label="Checklist completion" />
      </div>
      {rows.map(([, t], i) => (
        <label key={t}>
          <input
            type="checkbox"
            checked={done.includes(i)}
            onChange={(e) => set(e.target.checked ? [...done, i] : done.filter((x) => x !== i))}
          />
          {t}
        </label>
      ))}
      <div className="actions">
        <button className="cta rust" onClick={() => window.print()}>
          Print checklist
        </button>
        <button className="link" onClick={() => set([])}>
          Reset
        </button>
      </div>
    </div>
  )
}
export function Page({ path, open, bench, Inquiry, Signin, paused, setPaused }) {
  const d = copy[path]
  const id = items.findIndex((i) => path === '/products/' + i[1])
  const form = { '/contact': 'contact', '/request-demo': 'demo', '/sign-in': 'signin' }[path]
  const legal = ['/terms', '/privacy'].includes(path)
  const grouping = ['/solutions', '/products', '/resources', '/pricing'].includes(path)
  const shot = artwork[path] || '/media/steel.webp'
  const sections = d ? sectionsFor(path, d.rows) : []
  const checklist = path.includes('pilot-checklist')
  const index = checklist
    ? []
    : [
        ...(d?.table.length
          ? [{ id: 'scorecard', title: path === '/trust' ? 'Record permissions' : 'Scorecard' }]
          : []),
        ...sections,
      ]
  const product = id >= 0 || path === '/products'
  const to =
    path === '/pricing' || path === '/pilot'
      ? '/pilot#request'
      : path === '/about'
        ? '/contact'
        : id >= 0 && id !== 1
          ? '/request-demo?product=' + items[id][1]
          : '/demo'
  return (
    <>
      <Header open={open} paused={paused} toggleMotion={() => setPaused(!paused)} />
      {path === '/demo' ? (
        <>
          <h1 className="sr-only">Press Review workspace</h1>
          <Bench {...bench} full />
          <div className="exit-demo">
            <a href={href('/')}>Return home</a>
            <a href={href('/pilot')}>Review pilot scope ↗</a>
          </div>
        </>
      ) : form ? (
        <div className="form-page" data-shot="">
          <h1 className="sr-only">{pageTitle(path)}</h1>
          <div className="form-back">
            <img alt="" src={form === 'signin' ? '/media/factory-fallback.webp' : '/media/horizon.webp'} />
          </div>
          <div className="sheet">
            {form === 'signin' ? (
              <Signin />
            ) : (
              <Inquiry type={form} close={() => (location.href = href('/'))} />
            )}
          </div>
        </div>
      ) : !d ? (
        <div className="block no-page">
          <h1>We couldn’t find that page.</h1>
          <a className="link" href={href('/')}>
            Return home <ArrowRight />
          </a>
        </div>
      ) : (
        <>
          <section
            className={'page-lead ' + (legal ? 'legal' : product ? 'technical' : 'panorama')}
            data-shot=""
          >
            <div>
              <div className="micro eyebrow">
                {d.label} / {legal ? 'Preview draft' : 'Research preview'}
              </div>
              <Headline title={d.title} />
              {d.lead && <p>{d.lead}</p>}
              {!legal && (
                <a href={href(to)} className="cta">
                  {to === '/demo'
                    ? 'Explore the demo'
                    : to === '/contact'
                      ? 'Contact the team'
                      : to.startsWith('/pilot')
                        ? 'Request a paid pilot'
                        : 'Request a guided demo'}
                  <ArrowRight />
                </a>
              )}
            </div>
            {!legal && (
              <figure>
                {product ? (
                  <>
                    <Blueprint index={Math.max(0, id)} progress={0.32} />
                    <figcaption className="micro">
                      <span>Die D-417</span>
                      <span>{id < 0 ? 'Assembly' : items[id][4]} / Simulated</span>
                    </figcaption>
                  </>
                ) : (
                  <img src={shot} alt="" />
                )}
              </figure>
            )}
          </section>
          {path === '/platform' && <Flow open={open} detail />}
          {path === '/pilot' && <PilotSteps standalone />}
          {path === '/resources' ? (
            <Library standalone />
          ) : (
            <section className="reading block" data-reading={path}>
              <div className="side-label">
                <span className="micro">
                  {legal
                    ? 'Research preview'
                    : path === '/results'
                      ? 'Proposed method · Results pending'
                      : d.label}
                </span>
                {index.length > 1 && (
                  <nav className="reading-index" aria-label="On this page">
                    {index.map(({ id, title }, i) => (
                      <a key={id} href={href(path + '#' + id)} data-part={id}>
                        <span className="micro">{String(i + 1).padStart(2, '0')}</span>
                        {title}
                      </a>
                    ))}
                  </nav>
                )}
                {!legal && (
                  <a href={href('/contact')} className="link">
                    Ask a question <ArrowUpRight />
                  </a>
                )}
              </div>
              <div className="text-col">
                {d.table.length > 0 && (
                  <table id="scorecard">
                    <thead>
                      <tr>
                        {d.table[0].map((t) => (
                          <th key={t}>{t}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {d.table.slice(1).map((row) => (
                        <tr key={row[0]}>
                          {row.map((cell) => (
                            <td key={cell}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {checklist ? (
                  <Checklist rows={d.rows} />
                ) : (
                  sections.map(({ id, title, body, icon, category }, i) => (
                    <article
                      key={id}
                      id={id}
                      className={path === '/pricing' && i < 2 ? 'scope' : undefined}
                    >
                      {id === 'review-context' && (
                        <figure className="story-still" data-shot="">
                          <img
                            src="/media/receiving.webp"
                            alt="Engineers reviewing the incoming tooling"
                            loading="lazy"
                          />
                        </figure>
                      )}
                      {category && (
                        <div className="micro article-tag">
                          {icon && <Waymark name={icon} />}
                          {category}
                        </div>
                      )}
                      <h2>{title}</h2>
                      <p>{body}</p>
                      {grouping && d.links[i] && (
                        <a className="link" href={href(d.links[i][1])}>
                          {d.links[i][0]} <ArrowUpRight />
                        </a>
                      )}
                      {i === 1 &&
                        [
                          '/resources/two-presses',
                          '/products/press-review',
                          '/solutions/engineering-review',
                        ].includes(path) && (
                          <div className="exhibit">
                            <div className="micro">Demo · Simulated data</div>
                            <Trace small />
                          </div>
                        )}
                    </article>
                  ))
                )}
                <div className="further">
                  {d.links.slice(grouping ? d.rows.length : 0).map(([title, url]) => (
                    <a className="link" key={url} href={href(url)}>
                      {title} <ArrowUpRight />
                    </a>
                  ))}
                </div>
              </div>
            </section>
          )}
          {path === '/about' && <Team />}
          {path === '/pilot' && (
            <div className="pilot-form" id="request" data-shot="">
              <div className="sheet">
                <Inquiry type="pilot" close={() => (location.href = href('/'))} />
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
