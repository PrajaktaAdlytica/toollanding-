import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const pages = JSON.parse(readFileSync(new URL('../src/editorial.json', import.meta.url)))
globalThis.location = new URL('https://preview.invalid/')
const { menuGroups, items, cases } = await import('../src/site.js')

test('All menu items, editorial links and product routes have destinations', () => {
  const routes = new Set(['/', '/demo', '/request-demo', '/sign-in', '/contact', '/team', ...Object.keys(pages)])
  assert.equal(routes.size, 27)
  for (const [, url] of [
    ...menuGroups.flatMap(([, links]) => links),
    ...Object.values(pages).flatMap((p) => p.links),
  ]) {
    assert.ok(routes.has(new URL(url, location).pathname), url)
  }
  for (const [, slug] of items) assert.ok(routes.has('/products/' + slug))
})
test('All chapters have titles, tables are rectangular, checklist and case counts match controls', () => {
  for (const [path, p] of Object.entries(pages)) {
    assert.ok(p.title && p.label, path)
    for (const row of p.table) assert.equal(row.length, p.table[0].length, path)
  }
  assert.equal(pages['/resources/pilot-checklist'].rows.length, 6)
  assert.deepEqual(
    cases.map((c) => c.id),
    ['TL-041', 'TL-042'],
  )
})
test('Offline hash navigation preserves sections and case selectors', async () => {
  globalThis.location = new URL('file:///ToolLanding-Preview.html')
  const { address, href } = await import('../src/site.js?file')
  for (const url of ['/pilot#request', '/demo?case=TL-042', '/#solutions', '/products/press-review']) {
    location.hash = href(url)
    const expected = new URL(url, 'https://preview.invalid')
    assert.equal(address().path, expected.pathname)
    assert.equal(address().query.toString(), expected.searchParams.toString())
    assert.equal(address().section, expected.hash.slice(1))
  }
  location.hash = '#workbench'
  assert.equal(address().path, '/')
  assert.equal(address().section, 'workbench')
})
