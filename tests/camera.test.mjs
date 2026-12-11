import test from 'node:test'
import assert from 'node:assert/strict'
import { dieShot } from '../src/camera.js'

for (const [width, height] of [
  [1440, 810],
  [1280, 720],
  [768, 1024],
  [390, 844],
  [320, 700],
]) {
  test(`The camera pushes in, orbits and settles at ${width} × ${height}`, () => {
    const frame = (p) => dieShot(p, 1, width, height)
    const start = frame(0),
      detail = frame(0.4),
      end = frame(1)
    assert.ok(dieShot(0, 0, width, height).distance > start.distance)
    assert.ok(detail.distance < start.distance * 0.57)
    assert.equal(detail.x, 0.5)
    assert.ok(end.pitch > detail.pitch && end.yaw > detail.yaw)
    assert.ok(end.distance > detail.distance * 2)
    assert.deepEqual(frame(0.96), end)
    let prev = start
    for (let i = 1; i <= 1000; i++) {
      const now = frame(i / 1000)
      assert.ok(Object.values(now).every(Number.isFinite))
      assert.ok(Math.abs(now.distance / prev.distance - 1) < 0.01)
      assert.ok(Math.abs(now.x - prev.x) < 0.003 && Math.abs(now.y - prev.y) < 0.003)
      prev = now
    }
    assert.deepEqual(frame(0.4), detail)
    assert.deepEqual(frame(0), start)
  })
}
