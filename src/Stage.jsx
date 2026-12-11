import { playOpening } from './opening'
import { Brand } from './Brand'
import { Waymark } from './Wayfinding'
import { CaretDown, UserCircle } from './icons'
import { href, menuGroups } from './site'
import React, { lazy, Suspense, useEffect, useLayoutEffect, useCallback, useRef, useState } from 'react'
import gsap from 'gsap'
import { line } from 'd3-shape'
import { ease as smooth } from './camera.js'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  Warning,
  Pause,
  Play,
  ArrowCounterClockwise,
  List,
  X,
} from './icons.jsx'
const DieView = lazy(() => import('./DieView.jsx'))
export const records = [
  { id: 'P-14', rev: 'Rev C', date: '19 Jun', values: [0, 4, 16, 38, 12, 0] },
  { id: 'P-22', rev: 'Rev B', date: '18 Apr', values: [0, 3, 15, 37, 11, 0] },
]
class ModelBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.lost()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
function Haze({ active }) {
  const ref = useRef()
  useEffect(() => {
    if (!active) return
    const el = ref.current,
      g = el.getContext('2d')
    let raf,
      t0 = performance.now(),
      last = 0
    const motes = Array.from({ length: 125 }, () => [
      Math.random(),
      Math.random(),
      0.24 + Math.random() * 0.76,
      Math.random() * 6.28,
    ])
    function frame(t) {
      raf = requestAnimationFrame(frame)
      if (t - last < 32) return
      last = t
      const w = el.clientWidth,
        h = el.clientHeight
      if (el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
      }
      const s = (t - t0) / 1000
      g.clearRect(0, 0, w, h)
      g.globalCompositeOperation = 'lighter'
      const sun = g.createRadialGradient(0.515 * w, 0.33 * h, 0, 0.515 * w, 0.33 * h, 0.213 * w)
      sun.addColorStop(0, 'rgba(255,165,61,' + (0.19 + 0.073 * Math.sin(0.85 * s)) + ')')
      sun.addColorStop(0.23, 'rgba(255,144,53,.064)')
      sun.addColorStop(1, 'rgba(255,126,58,0)')
      g.fillStyle = sun
      g.fillRect(0, 0, w, h)
      for (const [a, b, d, r] of motes) {
        const q = (a + s * 0.028 * d) % 1,
          v = (b + s * 0.017 * d) % 1
        const x = w * (0.58 - q * 0.43) + Math.sin(s * 0.67 + r) * 10 * d,
          y = h * (0.25 + q * 0.38 + v * 0.53 - 0.19) + Math.cos(s * 0.48 + r) * 16
        const alpha =
          (0.38 + 0.21 * Math.sin(s * 1.1 + r)) * d * Math.sin(q * Math.PI) * Math.sin(v * Math.PI)
        g.fillStyle = 'rgba(255,207,126,' + alpha + ')'
        g.beginPath()
        g.arc(x, y, d * 1.4, 0, Math.PI * 2)
        g.fill()
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [active])
  return <canvas className="motes" ref={ref} aria-hidden="true" />
}
export function Trace({ small = false }) {
  const [index, setIndex] = useState(3)
  const draw = line()
    .x((_, i) => i * 200)
    .y((d) => 115 - d * 2.71)
  const x = index * 20
  return (
    <div className={'trace' + (small ? ' compact' : '')}>
      <div className="trace-title">
        <div className="micro">Historical load · kN</div>
        <div className="trace-values">
          {records.map((r) => (
            <span key={r.id}>
              {r.id} · {r.rev} · {r.date} <b>{r.values[index]} kN</b>
            </span>
          ))}
        </div>
      </div>
      <div className="plot">
        <svg
          aria-hidden="true"
          width="100%"
          height="100%"
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
        >
          {records.map((r, i) => (
            <path
              key={i}
              d={draw(r.values)}
              fill="none"
              stroke={i ? '#ff985c' : '#fff9e8'}
              strokeDasharray={i ? '6 6' : 'none'}
              strokeWidth={i ? 2.3 : 2}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <span className="cursor" style={{ left: x + '%' }}>
          <span style={{ top: (115 - records[0].values[index] * 2.71) / 1.2 + '%' }} />
        </span>
        <input
          type="range"
          min="0"
          max="5"
          step="1"
          value={index}
          aria-label="Cycle position"
          aria-valuetext={
            x +
            '% of cycle. P-14 ' +
            records[0].values[index] +
            ' kN, P-22 ' +
            records[1].values[index] +
            ' kN.'
          }
          onChange={(e) => setIndex(Number(e.target.value))}
        />
      </div>
      <div className="ticks micro">
        {[0, 20, 40, 60, 80, 100].map((v) => (
          <span className={v === x ? 'current' : ''} key={v}>
            {v}%
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Simulated historical load in kN at each cycle position</caption>
        <thead>
          <tr>
            <th>Source</th>
            {[0, 20, 40, 60, 80, 100].map((v) => (
              <th key={v}>{v}%</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <th>
                {r.id} · {r.rev} · {r.date}
              </th>
              {r.values.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function Header({ open }) {
  const [group, expand] = useState(-1)
  const nav = useRef(null)
  useEffect(() => {
    const outside = (e) => {
      if (!nav.current?.contains(e.target)) {
        expand(-1)
        setMenu(false)
      }
    }
    const key = (e) => {
      if (e.key === 'Escape' && group !== -1) {
        nav.current?.querySelector('[data-group="' + group + '"]')?.focus()
        expand(-1)
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', key)
    }
  }, [group])

  const [menu, setMenu] = useState(false),
    toggle = useRef(null)
  useEffect(() => {
    function esc(e) {
      if (e.key === 'Escape' && menu && group === -1) {
        setMenu(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [menu, group])
  return (
    <header
      ref={nav}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          expand(-1)
          setMenu(false)
        }
      }}
      className={menu ? 'navbar menu-open' : 'navbar'}
      onClick={(e) => {
        if (e.target.closest('a')) setMenu(false)
      }}
    >
      <a href={href('/')} aria-label="ToolLanding home">
        <Brand />
      </a>
      <button
        ref={toggle}
        className="burger icon"
        aria-controls="main-nav"
        aria-expanded={menu}
        aria-label={menu ? 'Close navigation' : 'Open navigation'}
        onClick={() => {
          setMenu(!menu)
          expand(-1)
        }}
      >
        {menu ? <X /> : <List />}
        <span>Menu</span>
      </button>
      <nav id="main-nav" aria-label="Primary">
        {menuGroups.map(([title, links], i) => (
          <div className="nav-item" key={title}>
            <button data-group={i} aria-expanded={group === i} onClick={() => expand(group === i ? -1 : i)}>
              <Waymark name={title} />
              {title}
              <CaretDown aria-hidden="true" className="nav-caret" />
            </button>
            {group === i && (
              <div className="drop">
                {links.map(([label, url]) => (
                  <a
                    key={url}
                    href={href(url)}
                    onClick={() => {
                      expand(-1)
                      setMenu(false)
                    }}
                  >
                    <Waymark name={label} />
                    {label}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
        <a href={href('/pricing')}>
          <Waymark name="Pricing" />
          Pricing
        </a>
      </nav>
      <button
        className="sign"
        onClick={() => {
          setMenu(false)
          open('signin')
        }}
      >
        <UserCircle aria-hidden="true" />
        Sign in
      </button>
      <a className="nav-demo" href={href('/demo')}>
        Open demo <ArrowUpRight aria-hidden="true" />
      </a>
    </header>
  )
}
export function Stage({ open, paused, setPaused }) {
  const host = useRef(null),
    stage = useRef(null),
    trigger = useRef(null)
  const openingDone = useRef(false)
  const motion = useRef({ p: 0, seconds: 0, enter: 0, inscription: 0, x: 0, y: 0, paused: false })
  const [chapter, setChapter] = useState(0)
  const technical = chapter === 2
  const travel = useRef(null)

  const [visible, setVisible] = useState(true),
    [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), []),
    lost = useCallback(() => setReady(false), [])
  const [replay, setReplay] = useState(0)
  const frozen = useRef(null)
  const toggleMotion = () => {
    stopTravel()
    frozen.current = paused ? null : { scroll: window.scrollY, p: motion.current.p }
    setPaused(!paused)
  }
  // Use the normal document scroll position for the optional guided move too.
  // Any manual navigation immediately gives control back to the reader.
  const stopTravel = useCallback(() => {
    travel.current?.kill()
    travel.current = null
  }, [])
  const moveToTech = () => {
    if (!trigger.current) return
    stopTravel()
    const target = trigger.current - 1
    if (paused) return window.scrollTo({ top: target, behavior: 'instant' })
    const pos = { top: window.scrollY }
    travel.current = gsap.to(pos, {
      top: target,
      duration: 4.5,
      ease: 'sine.inOut',
      onUpdate: () => window.scrollTo({ top: pos.top, behavior: 'instant' }),
      onComplete: () => {
        travel.current = null
      },
    })
  }
  useEffect(() => {
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    events.forEach((name) => window.addEventListener(name, stopTravel, { passive: true }))
    return () => {
      stopTravel()
      events.forEach((name) => window.removeEventListener(name, stopTravel))
    }
  }, [stopTravel])
  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => {
      stopTravel()
      frozen.current = null
      setPaused(media.matches)
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '30px',
    })
    observer.observe(host.current)
    media.addEventListener('change', onChange)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', onChange)
    }
  }, [stopTravel])
  useLayoutEffect(() => {
    const el = stage.current,
      m = motion.current
    m.paused = paused
    const desk = document.getElementById('source')
    const journey = host.current
    let lastChapter = -1
    function apply(t) {
      if (frozen.current && Math.abs(window.scrollY - frozen.current.scroll) > 2) frozen.current = null
      const p = paused ? (frozen.current?.p ?? Number(t >= 0.48)) : t
      m.p = p
      const night = smooth(0.22, 0.55, p)
      const reveal = smooth(0.67, 0.845, p)
      const macro = smooth(0.12, 0.31, p) * (1 - smooth(0.53, 0.745, p))
      const values = {
        night,
        macro,
        second: reveal,
        rise: smooth(0, 0.21, p),
        first: 1 - smooth(0.012, 0.147, p),
        trace: smooth(0.764, 0.878, p),
        draw: smooth(0.79, 0.963, p),
        caption: smooth(0.2, 0.31, p) * (1 - smooth(0.535, 0.646, p)),
        controls: 1 - smooth(0.043, 0.13, p) + smooth(0.14, 0.235, p),
        veil: smooth(0.075, 0.185, p) * (1 - smooth(0.74, 0.835, p)),
      }
      for (const [name, val] of Object.entries(values)) {
        const prop = '--' + name
        const value = val.toFixed(5)
        if (el.style.getPropertyValue(prop) !== value) el.style.setProperty(prop, value)
      }
      const next = p < 0.135 ? 0 : p < 0.71 ? 1 : 2
      if (next !== lastChapter) {
        lastChapter = next
        setChapter(next)
      }
    }
    // The opening, paper reveal and rest of the reel read the same camera.
    // Native sticky tracks handle registration even between animation frames.
    let previous = -1,
      previousExit = -1
    journey.paintStage = (position, end, height) => {
      trigger.current = end
      const p = Math.min(1, Math.max(0, position / end))
      const q = paused ? 0 : Math.min(1, Math.max(0, (position - end) / height))
      if (p === previous && q === previousExit) return
      if (p !== previous) apply(p)
      previous = p
      if (q === previousExit) {
        m.render?.()
        return
      }
      previousExit = q
      const reveal = paused ? 1 : smooth(0.12, 0.895, q)
      el.style.setProperty('--outgoing', 1 - smooth(0.035, 0.39, q))
      desk.style.setProperty('--paper', reveal)
      desk.style.setProperty('--records', paused ? 1 : smooth(0.31, 0.61, q))
      desk.classList.toggle('passing', reveal < 0.46)
      desk.classList.toggle('settled', reveal === 1)
      el.inert = q > 0.36
      m.handoff = smooth(0.01, 0.85, q)
      m.render?.()
    }
    return () => {
      delete journey.paintStage
      el.style.removeProperty('--outgoing')
      for (const prop of ['--paper', '--records']) desk.style.removeProperty(prop)
      desk.classList.remove('passing', 'settled')
      el.inert = false
    }
  }, [paused])
  useLayoutEffect(() => playOpening(stage.current, motion, paused, replay, openingDone), [paused, replay])
  const again = () => {
    stopTravel()
    frozen.current = null
    openingDone.current = false
    window.scrollTo({ top: 0, behavior: 'instant' })
    setPaused(false)
    setReplay((v) => v + 1)
  }
  return (
    <section
      className={paused ? 'journey still' : 'journey'}
      id="home"
      ref={host}
      aria-label="ToolLanding press review"
    >
      <div className="stage-track">
        <div
          ref={stage}
          className={
            'stage' + (ready ? ' has-gl' : '') + (chapter ? ' tech' : '') + (paused ? ' static' : '')
          }
          onPointerMove={(e) => {
            if (e.pointerType === 'touch') return
            motion.current.x = (e.clientX / window.innerWidth) * 2 - 1
            motion.current.y = (e.clientY / window.innerHeight) * 2 - 1
          }}
          onPointerLeave={() => {
            motion.current.x = 0
            motion.current.y = 0
          }}
        >
          <div className="gridfield" aria-hidden="true" />
          <div className="factory" aria-hidden="true">
            <img className="clean" alt="" fetchPriority="high" src="/media/factory-clean.webp" />
            {!ready && (
              <img alt="" className="poster" fetchPriority="high" src="/media/factory-fallback.webp" />
            )}
            <Haze active={visible && !paused && !technical} />
          </div>
          <div className="render" aria-hidden="true">
            <ModelBoundary lost={lost}>
              <Suspense fallback={null}>
                <DieView active={visible && !paused} ready={onReady} lost={lost} motion={motion} />
              </Suspense>
            </ModelBoundary>
          </div>
          {!ready && <img className="die-still" alt="" src="/media/die-fallback.webp" />}
          <div className="shade" aria-hidden="true" />
          <Header open={open} />
          <div className="focus-caption micro" aria-hidden="true">
            <span>D-417</span>
            <i />
            Rev C
          </div>
          <div className="opening" inert={chapter !== 0}>
            <div className="hero-copy">
              <h1 className="headline" aria-label="Know which press can take a transferred die.">
                {['Know which press', 'can take a', 'transferred die.'].map((t) => (
                  <span className="line-box" key={t}>
                    <span className="line">{t}</span>
                  </span>
                ))}
              </h1>
              <p>Compare die revisions and press records before the first trial.</p>
              <div className="hero-actions actions">
                <a className="cta" href={href('/demo')}>
                  Explore the demo <ArrowRight />
                </a>
                <button className="link" onClick={() => open('pilot')}>
                  Request a paid pilot <ArrowUpRight />
                </button>
              </div>
            </div>
            <div className="ledger">
              <button className="go" onClick={moveToTech}>
                <ArrowDown /> Press Review
              </button>
              <span className="micro">Demo · Simulated data</span>
              <button className="status" onClick={() => open('review', 0)}>
                <b>P-14</b> Rev C record found
              </button>
              <button className="status" onClick={() => open('review', 1)}>
                <b>P-22</b> Trace predates Rev C <Warning />
              </button>
            </div>
          </div>
          <div className="engineering" inert={!technical}>
            <div className="tech-copy">
              <div className="eyebrow micro">D-417 &nbsp; / &nbsp; Press Review</div>
              <h2>
                One die.
                <br />
                Two presses.
              </h2>
              <p>The P-22 trace comes from an earlier revision.</p>
              <a className="link" href="#source">
                Check the source <ArrowDown />
              </a>
            </div>
            <div className="tracewrap">
              <Trace />
              <span className="micro trace-note">Demo · Simulated data</span>
            </div>
          </div>
          <div className="playback">
            <button
              className="icon"
              onClick={toggleMotion}
              aria-label={paused ? 'Resume motion' : 'Pause motion'}
              title={paused ? 'Resume motion' : 'Pause motion'}
            >
              {paused ? <Play weight="fill" /> : <Pause weight="fill" />}
            </button>
            <button
              className="icon"
              onClick={again}
              title="Replay the opening"
              aria-label="Replay the opening"
            >
              <ArrowCounterClockwise />
            </button>
          </div>
          <div className="intro" hidden aria-hidden="true">
            <img className="dawn" alt="" fetchPriority="high" />
            <Brand standalone />
          </div>
        </div>
      </div>
    </section>
  )
}
