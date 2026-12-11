import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const asset = name => readFileSync(new URL('../public/' + name, import.meta.url))
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

test('Both press layers match the resting mark and the site lockups', () => {
  const paths = ['punch', 'platen'].map(id => asset(id+'.svg').toString().match(/ d="([^"]+)"/)[1])
  for (const file of ['die-fit', 'logo-light', 'logo-dark', 'logo-mono', 'mask-icon', 'favicon']) {
    const svg = asset(file + '.svg').toString()
    for (const path of paths) assert.ok(svg.includes(path), file)
    assert.doesNotMatch(svg, /<(?:text|image)\b/)
  }
})
test('Tab, touch and app icon links resolve to the declared dimensions', () => {
  const manifest = JSON.parse(asset('site.webmanifest'))
  assert.match(html, /rel="manifest" href="\/site.webmanifest"/)
  assert.match(html, /href="\/favicon.svg"/)
  for(const size of [16,32,48,180,192,512]){
    const file = size===180 ? 'apple-touch-icon.png' : 'favicon-'+size+'.png'
    const bytes = asset(file)
    assert.equal(bytes.readUInt32BE(16), size)
    assert.equal(bytes.readUInt32BE(20), size)
    const dimensions = size+'x'+size
    if(size<192) assert.ok(html.includes('sizes="'+dimensions+'" href="/'+file+'"'))
    else assert.ok(manifest.icons.some(icon=>icon.src==='/'+file && icon.sizes===dimensions))
  }
  const ico = asset('favicon.ico')
  assert.equal(ico.readUInt16LE(4),3)
  assert.deepEqual([ico[6],ico[22],ico[38]],[16,32,48])
})
