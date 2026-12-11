import { ease } from './camera.js'
const unit = (n) => Math.min(1, Math.max(0, n))
export const navHeight = () => document.querySelector('.chapters')?.offsetHeight || 0
export const productProgress = (rect, h, nav, lag = 0) =>
  unit((nav - rect.top - lag) / Math.max(1, rect.height - h + nav))

// A continuous exponential response, including the first frame after a pause.
// Follow longer flicks more closely without switching abruptly from drag to snap.
// The camera never runs beyond the target or moves against a direction change.
export function followCamera(position, target, elapsed, height) {
  const delta = target - position
  const distance = Math.abs(delta)
  if (distance < 0.1 || distance > 1.5 * height) return target
  const dt = Math.min(1 / 30, Math.max(0, elapsed))
  const rate = 10 + 12 * ease(0.14, 0.6, distance / height)
  return position + delta * -Math.expm1(-dt * rate)
}

// Both sides of a cut use exactly the same run. The extra scroll distance is
// measured from CSS, so the camera and sticky tracks agree at fractional sizes.
export function framing(rect, h, nav, lag = 0, extra = 0) {
  const size = Math.max(1, h - nav)
  const run = size + extra
  const into = unit((h + extra - rect.top - lag) / run)
  const away = unit((h - rect.bottom - lag) / run)
  const enter = ease(0.04, 0.96, into)
  const leave = ease(0.04, 0.96, away)
  return {
    into,
    away,
    enter,
    leave,
    exposure: ease(0.215, 0.765, into),
    copy: ease(0.51, 0.8, into) * (1 - ease(0.2, 0.49, away)),
    spill: Math.min(Math.max(0, nav - rect.top - lag), Math.max(0, rect.height - size)),
    travel: unit((h + extra - rect.top - lag) / (size + 2 * extra + rect.height)),
  }
}

export function titlePosition(p) {
  return [1, 2, 3].reduce((s, n) => s + ease(n / 4 - 0.083, n / 4 + 0.083, p), 0)
}

// Positive at the lower edge, negative at the upper edge. Between them is
// a fully settled reading area. Ease the last row home at the document end.
export function edgePosition({ top, bottom }, height, lag, position, remaining, stagger = 0) {
  const span = Math.min(220, height * 0.28)
  const offset = Math.min(span * 0.34, Math.max(-span * 0.34, lag))
  const into = height - top - offset
  const out = bottom + offset
  const distance = span * (1 + stagger)
  if (into < distance) return (1 - ease(-12, distance, into)) * ease(0, span, remaining)
  if (out < distance) return -(1 - ease(-12, distance, out)) * ease(0, span, position)
  return 0
}
