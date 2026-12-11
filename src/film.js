import { useLayoutEffect, useRef } from 'react'
import { followCamera, framing, productProgress, titlePosition } from './trajectory'
import { collectReveals } from './reveals'
import { ease } from './camera'

function set(el, name, value) {
  const v = value.toFixed(5)
  if (el.style.getPropertyValue(name) !== v) el.style.setProperty(name, v)
}

// All subjects are sampled from the same scroll position, including on
// reverse scroll, hash navigation, a resize, or a change in record height.
export function useFilm(route, paused) {
  const bookmark = useRef(null)
  useLayoutEffect(() => {
    const sampleReveals = collectReveals()
    const reel = document.querySelector('.reel')
    const ruler = reel?.querySelector('.screen-size')
    const bar = reel?.querySelector('.chapters')
    const chapters = [...(bar?.querySelectorAll('nav a') || [])].map((link) => ({
      link,
      id: link.hash.slice(1),
    }))
    let highlighted
    const desk = document.querySelector('#source')
    const journey = document.querySelector('.journey')
    const short = matchMedia('(max-height: 640px)')
    const shots = [...document.querySelectorAll('[data-shot]')].map((node) => {
      const rail = node.closest('.take')
      return { node, rail, anchor: rail || node, zone: null, previous: null }
    })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const resize = new ResizeObserver(schedule)
    // Keep the current chapter in view if pause removes the overlaps.
    const saved = bookmark.current
    if (saved && saved.paused !== paused && saved.anchor.isConnected) {
      window.scrollBy({ top: saved.anchor.getBoundingClientRect().top - saved.top, behavior: 'instant' })
    }
    bookmark.current = null
    let frame = 0,
      camera = scrollY,
      lastTime = 0
    function measure(now = performance.now()) {
      frame = 0
      const nav = bar?.offsetHeight || 0
      const rulerBox = ruler?.getBoundingClientRect()
      const h = rulerBox?.height || innerHeight
      const live = !paused && !reduced.matches
      const extra = live ? rulerBox?.width || 0 : 0
      const target = scrollY
      const dt = lastTime ? (now - lastTime) / 1000 : 1 / 60
      camera = live ? followCamera(camera, target, dt, h) : target
      const lag = target - camera
      lastTime = lag ? now : 0
      if (lag) schedule()
      const rects = shots.map((s) => s.anchor.getBoundingClientRect())
      const paintReveals = sampleReveals(h, lag, live)
      const paper = reel && desk.getBoundingClientRect()
      paintReveals()
      if (reel) {
        const start = target + paper.top - h
        journey.paintStage?.(camera, Math.max(1, start), h)
        const map = rects[0]
        const first = framing(map, h, nav, lag, extra)
        set(desk, '--depart', live ? first.enter : 0)
        const shift = live ? Math.min(Math.max(0, -paper.top - lag), Math.max(0, paper.height - h)) : 0
        set(desk, '--paper-shift', shift)
        const reveal = live ? ease(0.08, 0.35, first.into) : 1
        set(bar, '--show', reveal)
        bar.style.visibility = reveal === 0 ? 'hidden' : ''
        let current = chapters[0]
        for (const chapter of chapters) {
          const i = shots.findIndex((s) => s.rail?.id === chapter.id)
          if (i >= 0 && rects[i].top + lag <= (h + nav + extra) / 2) current = chapter
        }
        if (current !== highlighted) {
          highlighted?.link.removeAttribute('aria-current')
          current?.link.setAttribute('aria-current', 'location')
          highlighted = current
        }
        // Save a stable reading position, independent of the animated children.
        const index = rects.findIndex((r) => r.bottom >= nav - extra * 0.5)
        if (map.top < h && index >= 0) {
          const r = rects[index]
          const next = r.bottom < nav + (h - nav) * 0.48 && index + 1 < shots.length
          const i = next ? index + 1 : index
          const top = Math.min(nav, Math.max(h - rects[i].height, rects[i].top))
          bookmark.current = { anchor: shots[i].anchor, top, paused }
        } else bookmark.current = null
      }
      for (let i = 0; i < shots.length; i++) {
        const s = shots[i],
          { node, rail, anchor } = s,
          r = rects[i]
        const zone = r.top + lag > h * 1.15 + extra ? 1 : r.bottom + lag < nav - h * 0.15 - extra ? -1 : 0
        const active = zone === 0
        if (zone !== s.zone) {
          node.classList.toggle('onscreen', active)
          s.zone = zone
        } else if (!active) continue
        if (r.top < h * 0.91 || !live) node.classList.add('played')
        const shot = framing(r, h, nav, lag, extra)
        const product = rail?.id === 'products'
        if (rail) {
          const last = rail.id === 'outlook'
          const leave = last ? 0 : shot.leave
          const visible = live ? shot.exposure : 1
          set(rail, '--expose', visible)
          set(rail, '--approach', live ? 1 - shot.enter : 0)
          set(rail, '--depart', live ? leave : 0)
          const copy = last ? ease(0.57, 0.88, shot.into) : shot.copy
          set(rail, '--legible', live ? copy : 1)
          set(rail, '--iris', live ? ease(0.165, 0.835, shot.into) : 1)
          const spill = product && !short.matches ? 0 : shot.spill
          if (spill !== s.spill) {
            rail.style.setProperty('--spill', spill + 'px')
            s.spill = spill
          }
          rail.classList.toggle('in-transit', live && (shot.enter < 1 || leave > 0))
          rail.classList.toggle('distant', live && (shot.into < 0.62 || (!last && shot.away >= 0.4)))
          if (product) {
            const p = productProgress(r, h, nav, lag)
            const index = Math.min(3, Math.floor(p * 4))
            if (!short.matches && !reduced.matches && s.index !== index) {
              anchor.selectProduct?.(index)
              s.index = index
            }
            set(rail, '--title', titlePosition(p))
            if (live) {
              set(rail, '--through', p)
              const orbit = p - 0.21 * (1 - shot.enter) + 0.24 * leave
              if (s.previous !== orbit) {
                anchor.drawScene?.(orbit)
                s.previous = orbit
              }
            } else if (s.previous === null) {
              anchor.drawScene?.(Number(rail.style.getPropertyValue('--through') || 0.64))
              s.previous = 0
            }
          }
        }
        if (!rail && node.drawScene) {
          const orbit = live ? 0.32 + 1.22 * Math.max(0, shot.travel - 0.46) : 0.32
          if (orbit !== s.previous) node.drawScene(orbit)
          s.previous = orbit
        }
        if (live) set(node, '--travel', shot.travel)
        else if (!node.style.getPropertyValue('--travel')) set(node, '--travel', 0.5)
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    // Tabbing into an overlapping frame must also bring its anchor on screen.
    function focus(event) {
      const rail = event.target.closest('.take')
      if (!rail || !rail.classList.contains('distant')) return
      rail.scrollIntoView({ block: 'start', behavior: 'instant' })
      camera = scrollY
      schedule()
    }
    shots.forEach(({ anchor }) => resize.observe(anchor))
    if (desk && reel) resize.observe(desk)
    measure()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    document.addEventListener('focusin', focus)
    return () => {
      resize.disconnect()
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      document.removeEventListener('focusin', focus)
      cancelAnimationFrame(frame)
    }
  }, [route, paused])
}
