import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { canStart, dieEntry, FILM, lightShot, SKY } from '../src/firstLight.js'
import { dieShot } from '../src/camera.js'

test('First Light respects motion preferences, restored positions and deep links', () => {
  const root = { paused: false, scroll: 0, hash: '', saveData: false, returning: false }
  assert.ok(canStart(root))
  assert.ok(canStart({ ...root, hash: '#/' }))
  for (const option of [
    { paused: true },
    { scroll: 5 },
    { hash: '#source' },
    { hash: '#/demo' },
    { saveData: true },
    { returning: true },
  ])
    assert.equal(canStart({ ...root, ...option }), false)
  assert.ok(statSync(new URL('../public' + SKY, import.meta.url)).size < 750 * 1024)
})

for (const [w, h] of [
  [1920, 810],
  [1440, 900],
  [779, 805],
  [390, 844],
  [320, 640],
]) {
  test('The room and the 3D die register with the hero at ' + w + ' × ' + h, () => {
    const shot = (t) => lightShot(t, w, h)
    const die = (t) => dieShot(0, dieEntry(t), w, h)
    const start = shot(0),
      end = shot(FILM)
    assert.ok(start.x - start.spanX / 2 > 0.522 && start.x + start.spanX / 2 < 0.977)
    assert.ok(start.y - start.spanY / 2 > 0.28 && start.y + start.spanY / 2 < 0.725)
    assert.equal(end.depth, 1)
    assert.equal(end.daylight, 0)
    const phone = w <= 760
    const boxHeight = h * (phone ? 0.75 : 1)
    const scale = Math.max(w / 1585, boxHeight / 992)
    const left = (w - 1585 * scale) * (phone ? 0.64 : 0.5)
    const top = h - boxHeight + (boxHeight - 992 * scale) * (phone ? 0.6 : 0.48)
    assert.ok(Math.abs(end.x - end.spanX / 2 + left / (1585 * scale)) < 1e-8)
    assert.ok(Math.abs(end.y - end.spanY / 2 + top / (992 * scale)) < 1e-8)
    assert.deepEqual(die(FILM), dieShot(0, 1, w, h))
    assert.ok(Math.abs(die(FILM - 0.01).x - die(FILM).x) * w < 0.1)
    let previous = start,
      priorDie = die(0)
    for (let i = 1; i <= FILM * 120; i++) {
      const now = shot(i / 120),
        tool = die(i / 120)
      assert.ok(Object.values(now).every(Number.isFinite))
      assert.ok(now.depth >= previous.depth && now.daylight <= previous.daylight)
      assert.ok(tool.distance <= priorDie.distance && tool.x <= priorDie.x)
      assert.ok(Math.abs(now.x - previous.x) < 0.002 && Math.abs(now.y - previous.y) < 0.002)
      previous = now
      priorDie = tool
    }
  })
}
