// Build a single local file that preserves Three.js, fonts and images without a server.
import { readFileSync, writeFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const destination = resolve(root, '../ToolLanding-Preview.html')
const bundle = await build({
  root,
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: 1024 * 1024,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const get = (test) => bundle.output.find(({ fileName }) => test.test(fileName))
const cache = new Map()
function embed(file) {
  if (!cache.has(file)) {
    const mime = { '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' }[extname(file)]
    const data = readFileSync(resolve(root, 'public', file.slice(1))).toString('base64')
    cache.set(file, 'data:' + mime + ';base64,' + data)
  }
  return cache.get(file)
}
const inline = (source) =>
  source.replace(
    /\/(?:media\/[\w-]+\.webp|(?:favicon|mask-icon|punch|platen|die-fit|logo-(?:light|dark|mono))\.svg|(?:favicon-(?:16|32|48)|apple-touch-icon)\.png)/g,
    embed,
  )
const css = inline(get(/\.css$/).source)
const js = inline(get(/\.js$/).code).replace(/<\/script/gi, '<\\/script')
const notices = readFileSync(resolve(root, 'public/credits.txt'), 'utf8').replaceAll('--', '–')
let html = inline(
  get(/index\.html$/)
    .source.replace(/<link [^>]*rel="(?:preload|manifest)"[^>]*>/g, '')
    .replace(/<script [^>]*src=[^>]*><\/script>/g, '')
    .replace(/<link [^>]*rel="stylesheet"[^>]*>/g, ''),
)
html = html
  .replace('</head>', () => '<style>' + css + '</style>\n</head>')
  .replace(
    '</body>',
    () => '<script type="module">' + js + '</script>\n<!--\n' + notices + '\n-->\n</body>',
  )
if (cache.size !== 22 || /(?:src|href)="\/|url\(["']?\/(?:assets|media)\//.test(html)) {
  throw new Error('The offline export still contains unbundled files. Check the asset list.')
}
writeFileSync(destination, html)
console.log('Saved', destination, 'with', cache.size, 'graphics embedded.')
