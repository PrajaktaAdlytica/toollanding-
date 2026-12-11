// Shot coordinates for the same physical die throughout the opening and scroll.
// A frame is expressed in scene units at the plane of focus, independent of DPI.
const mix = (a, b, t) => a + (b - a) * t
export const ease = (a, b, t) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

export function dieShot(p, entrance, width, height) {
  const wide = width >= 761
  const aspect = width / height
  const intro = (1 - entrance) * (1 - ease(0, 0.12, p))
  const center = ease(0.055, 0.315, p)
  const push = ease(0.045, 0.386, p)
  const pull = ease(0.412, 0.844, p)
  const compose = ease(0.56, 0.844, p)
  const lift = ease(0.295, 0.742, p)
  const sweep = ease(0.09, 0.68, p)
  const detail = push * (1 - pull)
  const opening = Math.max(7.73 / ((wide ? 0.598 : 0.95) * aspect), 5.16 / (wide ? 0.613 : 0.345))
  const closing = Math.max(
    7.73 / ((wide ? 0.54 : 0.9) * aspect),
    8.46 / (wide ? 0.566 : height < 775 ? 0.292 : 0.35),
  )
  const lens = 2 * Math.tan((27 * Math.PI) / 360)
  const from = opening / lens + 0.63
  const to = closing / lens + 0.63
  // Logarithmic dolly keeps the apparent speed consistent on very tall displays.
  const near = Math.max(5.15, 3.48 / (lens * aspect) + 0.68)
  const distance = Math.exp(mix(mix(Math.log(from), Math.log(near), push), Math.log(to), pull))
  return {
    distance: distance * (1 + 0.34 * intro),
    x: mix(
      mix(mix(wide ? 0.771 : 0.516, 0.5, center), wide ? 0.706 : 0.516, compose),
      wide ? 1.35 : 1.58,
      intro,
    ),
    y: mix(
      mix(
        mix(wide ? 0.561 + 0.026 * (1 - ease(1, 1.45, aspect)) : 0.686, 0.53, center),
        wide ? 0.401 : 0.545,
        compose,
      ),
      wide ? 0.9 : 0.91,
      intro,
    ),
    targetY: -0.048 * detail - 0.14 * intro,
    targetZ: 0.48 * detail,
    yaw: -0.405 + 1.1 * sweep - 0.065 * Math.sin(Math.PI * lift) + 0.27 * intro,
    pitch: 0.107 + 0.318 * lift + 0.066 * detail - 0.047 * intro,
    bank: -0.019 * (1 - center) - 0.094 * Math.sin(Math.PI * lift),
    detail,
    sweep,
    night: ease(0.26, 0.644, p),
    intro,
  }
}
