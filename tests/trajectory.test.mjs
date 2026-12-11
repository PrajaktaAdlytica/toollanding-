import { test } from 'node:test'
import assert from 'node:assert/strict'
import { followCamera, framing, productProgress, titlePosition } from '../src/trajectory.js'
const rect = (top, height) => ({ top, height, bottom: top + height })

for (const [h, nav] of [
  [860, 60],
  [844, 54],
  [700, 54],
  [568, 54],
]) {
  const size = h - nav
  test('Adjacent shots share a reversible playhead at ' + h + 'px', () => {
    for (const lag of [-0.1 * h, 0, 0.1 * h]) {
      for (let i = 0; i <= 100; i++) {
        const top = h - (size * i) / 100
        const prev = framing(rect(top - size - 115, size + 115), h, nav, lag)
        const next = framing(rect(top, size), h, nav, lag)
        assert.ok(Math.abs(prev.leave - next.enter) < 1e-9)
        assert.ok(Math.abs(prev.away - next.into) < 1e-9)
        assert.equal(prev.copy * next.copy, 0)
        assert.ok(Object.values(next).every(Number.isFinite))
        assert.ok(prev.exposure === 1 || next.exposure === 1)
      }
    }
  })
  test('Long records remain at full opacity until the last row clears at ' + h + 'px', () => {
    for (const shift of [0, 100, 260, 520]) {
      const shot = framing(rect(nav - shift, size + 520), h, nav)
      assert.equal(shot.spill, shift)
      assert.equal(shot.copy, 1)
      assert.equal(shot.exposure, 1)
      assert.equal(shot.leave, 0)
    }
  })
}
test('Product navigation lands in the stable part of every title', () => {
  for (let n = 0; n < 4; n++) {
    const height = 2821
    const p = productProgress(rect(60 - ((height - 800) * (n + 0.5)) / 4, height), 860, 60)
    assert.equal(titlePosition(p), n)
    assert.equal(Math.floor(p * 4), n)
  }
  assert.equal(titlePosition(0), 0)
  assert.equal(titlePosition(1), 3)
})

test('scroll spacing gives matching progress for both sides of the dissolve', () => {
  for (const h of [568, 700, 844, 860, 1031]) {
    const nav = 60,
      extra = 0.3 * h
    for (const lag of [-91.5, 0, 88]) {
      for (let y = 0; y < 1.5 * h; y += 3.5) {
        const outgoing = framing(rect(-y, h + 220), h, nav, lag, extra)
        const incoming = framing(rect(h + 220 + extra - y, h - nav), h, nav, lag, extra)
        assert.ok(Math.abs(incoming.enter - outgoing.leave) < 1e-10)
        assert.equal(outgoing.copy * incoming.copy, 0)
      }
    }
  }
})

test('flicks, reversals and idle frames do not overshoot or jump to the scroll position', () => {
  for (const hz of [30, 60, 90, 120, 144]) {
    let pos = 0
    for (const y of [0, 18, 98, 240, 465, 360, 160, 80, 145, 100, 0]) {
      const step = followCamera(pos, y, 1 / hz, 860)
      assert.ok(step >= Math.min(pos, y) && step <= Math.max(pos, y))
      if (Math.abs(y - pos) > 1) assert.ok(Math.abs(step - pos) < 0.55 * Math.abs(y - pos))
      pos = step
    }
    for (let i = 0; i < hz; i++) pos = followCamera(pos, 0, 1 / hz, 860)
    assert.equal(pos, 0)
  }
  assert.ok(followCamera(0, 250, 5, 860) < 100)
  assert.equal(followCamera(0, 7800, 1 / 60, 860), 7800)
})
test('a small gesture eases the same distance in the same time on high refresh screens', () => {
  const samples = [30, 60, 90, 120].map((hz) => {
    let x = 0
    for (let i = 0; i < hz / 5; i++) x = followCamera(x, 90, 1 / hz, 860)
    return x
  })
  assert.ok(Math.max(...samples) - Math.min(...samples) < 0.001)
})

import { edgePosition } from '../src/trajectory.js'
test('Editorial reveals retrace their path with a still, fully legible center', () => {
  for (const h of [568, 805, 900]) {
    const samples = Array.from({ length: h + 101 }, (_, i) => rect(h - i, 100))
    const sample = (r) => edgePosition(r, h, 0, 1000, 1000)
    const forward = samples.map(sample)
    assert.deepEqual(samples.reverse().map(sample).reverse(), forward)
    assert.ok(forward.every((value, i) => !i || value <= forward[i - 1]))
    assert.ok(forward[0] > 0.98 && forward.at(-1) < -0.98)
    assert.equal(sample(rect(h * 0.4, 100)), 0)
    assert.equal(Math.abs(edgePosition(rect(h - 40, 100), h, 20, 1000, 0)), 0)
    assert.equal(Math.abs(edgePosition(rect(-80, 100), h, -20, 0, 1000)), 0)
  }
})
test('Editorial easing limits lag and stays in bounds on quick flicks', () => {
  for (const delta of [-5000, -75, 0, 75, 5000]) {
    const sample = (pos) => edgePosition(rect(pos, 80), 805, delta, 500, 500, 0.45)
    assert.ok(sample(-120) >= -1 && sample(850) <= 1)
    assert.equal(sample(350), 0)
    assert.ok(sample(760) > 0 && sample(-40) < 0)
  }
})
