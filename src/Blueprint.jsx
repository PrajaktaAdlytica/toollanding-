import React, { useLayoutEffect, useState, useRef } from 'react'
import { navHeight } from './trajectory'
import { Shot } from './Shot'
import { items, href } from './site'
import { ArrowUpRight, ArrowRight } from './icons'

// Orthographic engineering projection. Rotate the assembled model in world space,
// then separate the plates along their registration axes as the reader descends.
const rings = Array.from({ length: 33 }, (_, i) => [
  Math.cos((i * Math.PI) / 16),
  Math.sin((i * Math.PI) / 16),
])
const posts = [
  [-123, -69],
  [123, -69],
  [123, 69],
  [-123, 69],
]
const faces = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
]
function dieGeometry(rotation, lift) {
  const c = Math.cos(rotation),
    s = Math.sin(rotation),
    pitch = 0.54 + 0.14 * lift
  const point = ([x, y, z]) =>
    [
      (310 + (x * c - y * s) * 1.17).toFixed(1),
      (308 + ((x * s + y * c) * Math.sin(pitch) - z * Math.cos(pitch)) * 1.17).toFixed(1),
    ].join(',')
  const outline = (points, closed = true) => 'M' + points.map(point).join('L') + (closed ? 'Z' : '')
  const square = (w, d, h, cut = 7) =>
    [
      [w - cut, d],
      [-w + cut, d],
      [-w, d - cut],
      [-w, -d + cut],
      [-w + cut, -d],
      [w - cut, -d],
      [w, -d + cut],
      [w, d - cut],
    ].map(([x, y]) => [x, y, h])
  const ring = (x, y, z, r) => outline(rings.map(([u, v]) => [x + r * u, y + r * v, z]))
  function slab(w, d, z, b) {
    const front = square(w, d, z),
      back = square(w, d, z - b)
    return outline(front) + outline(back) + front.map((pt, i) => outline([pt, back[i]], false)).join('')
  }
  const lines = []
  for (let i = 0; i < 4; i++) {
    let z = (i - 1.5) * (36 + 62 * lift)
    const outer = i === 0 || i === 3
    const w = outer ? 155 : 108,
      d = outer ? 99 : 66
    let shape = slab(w, d, z, outer ? 20 : 12) + outline(square(w - 4, d - 4, z))
    for (const [x, y] of faces) {
      const xx = x * (w - 15),
        yy = y * (d - 15)
      shape += ring(xx, yy, z, 5) + ring(xx, yy, z, 8)
      if (outer) shape += ring(x * 65, y * 83, z, 4)
    }
    if (outer) {
      for (const [x, y] of posts) {
        shape += ring(x, y, z, 14) + ring(x, y, z, 10)
        if (i === 0) {
          shape += ring(x, y, z + 55, 10) + ring(x, y, z + 55, 7)
          for (const sign of [-1, 1])
            shape += outline(
              [
                [x + sign * c * 10, y - sign * s * 10, z],
                [x + sign * c * 10, y - sign * s * 10, z + 55],
              ],
              false,
            )
        }
      }
      shape += outline(square(96, 54, z, 12)) + outline(square(88, 46, z, 12))
    } else {
      for (let q = 0; q < 5; q++)
        shape += outline(square(77 - q * 2, 39 - q * 2, z + (i === 1 ? 1 : -1) * q * 3, 15))
      for (let k = -2; k < 3; k++) shape += ring(29 * k, 51, z, 3) + ring(29 * k, -51, z, 3)
    }
    lines.push(shape)
  }
  const rails = posts
    .map(([x, y]) =>
      outline(
        [
          [x, y, -190],
          [x, y, 190],
        ],
        false,
      ),
    )
    .join('')
  return [...lines, rails]
}
export function Blueprint({ index = 1, progress = 0.65 }) {
  const group = useRef(null)
  useLayoutEffect(() => {
    const root = group.current,
      scene = root.closest('.take, .page-lead')
    function draw(p) {
      const lines = dieGeometry(0.35 + 0.88 * p, 0.32 + 0.66 * Math.sin(p * 2.5))
      lines.forEach((d, i) => root.children[i].setAttribute('d', d))
    }
    draw(progress)
    if (scene) {
      scene.drawScene = draw
      draw(Number(scene.style.getPropertyValue('--through') || progress))
      return () => {
        delete scene.drawScene
      }
    }
  }, [progress])
  return (
    <svg
      className="blueprint"
      viewBox="0 0 620 620"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinejoin="round"
    >
      <g opacity=".4" strokeWidth=".75">
        <path d="M21 310H599M310 24V596" strokeDasharray="9 5 2 5" />
        <circle cx="310" cy="310" r="263" strokeDasharray="2 8" />
        <path d="M27 103V518M21 103h12m-12 415h12M594 103V518M588 103h12m-12 415h12" />
      </g>
      <g ref={group}>
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            stroke={i === 4 ? '#93a6a7' : index === 3 - i ? '#ff965b' : 'currentColor'}
            strokeWidth={index === 3 - i ? 1.7 : i === 4 ? 0.75 : 1}
            strokeDasharray={i === 4 ? '6 8' : undefined}
          />
        ))}
      </g>
    </svg>
  )
}

export function ProductFilm({ paused }) {
  const [selected, set] = useState(0),
    host = useRef(null)
  useLayoutEffect(() => {
    const el = host.current
    el.selectProduct = set
    return () => {
      delete el.selectProduct
    }
  }, [])
  function jump(i) {
    const screen = document.querySelector('.screen-size')?.offsetHeight || innerHeight
    if (
      (paused && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      host.current.offsetHeight <= screen ||
      innerHeight <= 640
    )
      return set(i)
    const el = host.current
    window.scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top -
        navHeight() +
        ((el.offsetHeight - screen + navHeight()) * (i + 0.5)) / 4,
      behavior: paused ? 'instant' : 'smooth',
    })
  }
  const p = items[selected]
  return (
    <Shot id="products" host={host}>
      <section className="folio" data-shot="">
        <div className="folio-pin">
          <div className="film-top">
            <span className="micro">The product suite</span>
            <a className="link" href={href('/products')}>
              All products <ArrowUpRight />
            </a>
          </div>
          <div className="folio-mid">
            <div className="folio-nav">
              {items.map(([name], i) => (
                <button key={name} aria-pressed={selected === i} onClick={() => jump(i)}>
                  <span className="micro">0{i + 1}</span>
                  {name}
                </button>
              ))}
            </div>
            <div className="spin">
              <Blueprint index={selected} />
            </div>
            <div className="folio-note" key={selected}>
              <span className="micro">
                {p[4]} &nbsp; / &nbsp; {p[5]}
              </span>
              <h3>{p[2]}.</h3>
              <p>{p[3]}</p>
              <a href={href('/products/' + p[1])} className="link">
                Explore {p[0]} <ArrowRight />
              </a>
            </div>
          </div>
          <div className="big-index">
            <h2 aria-label={p[0]}>
              {items.map(([name], i) => (
                <span
                  key={name}
                  aria-hidden="true"
                  className={i === selected ? 'current' : ''}
                  style={{ '--step': i }}
                >
                  {name}
                </span>
              ))}
            </h2>
            <span className="micro">Demo · Simulated data</span>
          </div>
        </div>
      </section>
    </Shot>
  )
}
