import { ease } from './camera.js'

// The crane, sill and sun are registered to the same 1585 × 992 factory plate
// used in the resting hero. All timing is in seconds, independent of refresh rate.
export const FILM = 4.8
export const SKY = '/media/first-light.webp'
export const dieEntry = (seconds) => ease(2.45, FILM, seconds)
const mix = (a, b, t) => a + (b - a) * t
export function lightShot(seconds, width, height) {
  const aspect = width / height,
    phone = width <= 760
  const ratio = aspect / (1585 / 992)
  const travel = ease(0.2, 4.6, seconds)
  const arc = ease(2.0, 4.6, seconds)
  const portal = ease(0.48, 3.6, seconds)
  const retreat = mix(0.175, 1, travel)
  const h = phone ? 0.75 : 1
  const ax = phone ? 0.64 : 0.5,
    ay = phone ? 0.6 : 0.48
  const endW = Math.min(ratio / h, 1)
  const endH = Math.min(1, h / ratio)
  const finalX = ax + (0.5 - ax) * endW
  const finalY = ay + (1 - 0.5 / h - ay) * endH
  // Start between the jambs, ease out under the crane and turn towards the bench.
  const x = mix(0.709 + 0.028 * portal, finalX, arc)
  const y = mix(0.454 - 0.009 * portal, finalY, arc)
  const depth = mix(0.19, 1, travel)
  const spanY = retreat * mix(Math.min(1, 1 / ratio), endH / h, arc)
  const spanX = spanY * ratio
  const daylight = 1 - ease(3.36, FILM, seconds)
  return { x, y, depth, spanX, spanY, daylight, arc, portal }
}

export function canStart({ paused, scroll, hash, saveData, returning }) {
  return !paused && scroll < 2 && (!hash || hash === '#/') && !saveData && !returning
}
