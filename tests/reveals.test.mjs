import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collectReveals } from '../src/reveals.js'

test('Opposite entrances reverse, then settle when motion is disabled', () => {
  let top = 760
  const children = []
  const parentNode = { children }
  for (let i = 0; i < 2; i++) {
    const props = new Map()
    children.push({
      parentNode,
      props,
      getBoundingClientRect: () => ({ top, bottom: top + 100 }),
      matches: () => false,
      style: { setProperty: (key, v) => props.set(key, v), removeProperty: (key) => props.delete(key) },
      hasAttribute: (key) => props.has(key),
      setAttribute: (key, v) => props.set(key, v),
      removeAttribute: (key) => props.delete(key),
    })
  }
  globalThis.scrollY = 1000
  globalThis.document = {
    querySelectorAll: (selector) => (selector.includes('.reading article') ? children : []),
    documentElement: { scrollHeight: 3500 },
  }
  try {
    const sample = collectReveals()
    const position = () => children.map((n) => Number(n.props.get('--wing')))
    sample(800, 0, true)()
    const forward = position()
    assert.ok(forward[0] < 0 && forward[1] > 0)
    top = -60
    sample(800, 0, true)()
    assert.deepEqual(
      position(),
      forward.map((n) => -n),
    )
    top = 760
    sample(800, 0, true)()
    assert.deepEqual(position(), forward)
    sample(800, 0, false)()
    assert.ok(children.every((n) => n.props.size === 0))
  } finally {
    delete globalThis.scrollY
    delete globalThis.document
  }
})
