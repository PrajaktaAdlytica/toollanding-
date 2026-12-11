import gsap from 'gsap'
import { canStart, FILM, SKY, dieEntry } from './firstLight'

let visited = false
// Both the documentary stills and the 3D scene finish in the same composition.
// A refresh or the explicit replay control can always play the shot again.
export function playOpening(stage, motion, paused, replay, done) {
  const m = motion.current
  const curtain = stage.querySelector('.intro')
  const sky = curtain.querySelector('.dawn')
  const factory = stage.querySelector('.factory .clean')
  const mark = curtain.querySelector('.brand')
  const nav = stage.closest('.homepage').querySelector('.navbar')
  const logo = nav.querySelector('.signature')
  const copy = stage.querySelector('.opening')
  const controls = stage.querySelector('.playback')
  const shade = stage.querySelector('.shade')
  const canPlay =
    !done.current &&
    (replay ||
      canStart({
        paused,
        scroll: window.scrollY,
        hash: location.hash,
        saveData: navigator.connection?.saveData,
        returning: visited || performance.getEntriesByType('navigation')[0]?.type === 'back_forward',
      }))
  visited = true
  let closed = false,
    started = false,
    fallback = false,
    timer,
    resize
  const events = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'scroll', 'hashchange']
  const clock = { seconds: 0 }
  const finish = () => {
    if (closed) return
    closed = true
    done.current = true
    clearTimeout(timer)
    resize?.disconnect()
    m.startFilm = null
    m.useStill = null
    m.plates = null
    m.enter = m.inscription = 1
    m.seconds = FILM
    m.render?.()
    curtain.hidden = true
    delete stage.dataset.flight
    for (const el of [nav, copy, controls, shade, factory, stage.querySelector('.poster')]) {
      if (!el) continue
      el.style.removeProperty('opacity')
      el.style.removeProperty('transform')
    }
    factory.style.removeProperty('transform-origin')
    copy.querySelectorAll('.line,.hero-copy p,.hero-actions,.ledger').forEach((el) => {
      el.style.removeProperty('opacity')
      el.style.removeProperty('transform')
    })
    for (const e of events) window.removeEventListener(e, skip)
    document.removeEventListener('visibilitychange', visibility)
  }
  const skip = (e) => {
    if (e?.type === 'scroll' && scrollY < 2) return
    if (e?.type === 'keydown' && ['Meta', 'Control', 'Alt', 'Shift'].includes(e.key)) return
    timeline.kill()
    finish()
  }
  const visibility = () => {
    if (!started || closed) return
    if (document.hidden) timeline.pause()
    else timeline.resume()
  }
  if (!canPlay || paused) {
    finish()
    return
  }
  const timeline = gsap.timeline({ paused: true, onComplete: finish })
  m.enter = m.inscription = m.seconds = 0
  curtain.hidden = false
  stage.dataset.flight = ''
  sky.src = SKY
  const align = () => {
    const compact = !logo.offsetWidth
    const box = (compact ? nav.querySelector('.compact-mark') : logo).getBoundingClientRect(),
      host = stage.getBoundingClientRect()
    const w = box.width / (compact ? 96 : 678)
    mark.style.left = box.left - host.left + (compact ? 0 : 4 * w) + 'px'
    mark.style.top = box.top - host.top + 'px'
    mark.style.width = 96 * w + 'px'
  }
  align()
  resize = new ResizeObserver(align)
  resize.observe(stage)
  const start = (still = false) => {
    if (closed || started) return
    started = true
    clearTimeout(timer)
    fallback = still
    if (still) {
      m.startFilm = null
      m.plates = null
      const poster = stage.querySelector('.poster')
      if (poster)
        timeline.fromTo(poster, { opacity: 0 }, { opacity: 1, duration: 0.48, ease: 'sine.inOut' }, FILM)
      timeline.fromTo(
        factory,
        { scale: 1.32, transformOrigin: '72% 42%' },
        { scale: 1, duration: 3.5, ease: 'sine.inOut' },
        1.3,
      )
    }
    timeline.play(0)
    visibility()
  }
  let skyVisible = true
  const render = () => {
    const t = clock.seconds
    m.seconds = t
    m.enter = dieEntry(t)
    if (!fallback) m.render?.()
    // The first frame stays up while the GPU compiles the room and the die.
    if (skyVisible) {
      const alpha = 1 - gsap.utils.clamp(0, 1, (t - (fallback ? 1.4 : 0)) / (fallback ? 1.5 : 0.42))
      sky.style.opacity = alpha
      skyVisible = alpha > 0
    }
  }
  gsap.set([nav, copy, controls, shade], { opacity: 0 })
  gsap.set(sky, { opacity: 1 })
  gsap.set(mark, { opacity: 1 })
  timeline
    .to(clock, { seconds: FILM, duration: FILM, ease: 'none', onUpdate: render }, 0)
    .to(shade, { opacity: 1, duration: 1.18, ease: 'sine.inOut' }, 3.62)
    .fromTo(
      mark.querySelector('.platen'),
      { yPercent: 55, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.56, ease: 'power2.out' },
      3.86,
    )
    .fromTo(
      mark.querySelector('.punch'),
      { yPercent: -65, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.59, ease: 'power2.out' },
      4.04,
    )
    .to(nav, { opacity: 1, duration: 0.52, ease: 'sine.inOut' }, FILM)
    .to(mark, { opacity: 0, duration: 0.22, ease: 'sine.inOut' }, FILM + 0.28)
    .to(m, { inscription: 1, duration: 0.42, ease: 'sine.inOut' }, FILM)
    .set(copy, { opacity: 1 }, FILM)
    .fromTo(
      copy.querySelectorAll('.headline .line'),
      { opacity: 0, yPercent: 55 },
      { opacity: 1, yPercent: 0, duration: 0.72, stagger: 0.068, ease: 'power3.out' },
      FILM + 0.05,
    )
    .fromTo(
      copy.querySelectorAll('.hero-copy p,.hero-actions,.ledger'),
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.48, stagger: 0.08, ease: 'power2.out' },
      FILM + 0.31,
    )
    .to(controls, { opacity: 1, duration: 0.4 }, FILM + 0.44)
  // A gesture gives control to native scrolling immediately, including Tab
  // navigation. Never accelerate a long fly-through in response to a wheel.
  events.forEach((e) => window.addEventListener(e, skip, { passive: true }))
  document.addEventListener('visibilitychange', visibility)
  m.startFilm = () => start(false)
  Promise.all([factory.decode(), sky.decode()])
    .then(() => {
      if (closed || started) return
      m.plates = { factory, landscape: sky }
      m.render?.()
    })
    .catch(() => {
      if (!closed) skip()
    })
  m.useStill = () => start(true)
  timer = setTimeout(m.useStill, 1600)
  return () => {
    timeline.kill()
    finish()
  }
}
