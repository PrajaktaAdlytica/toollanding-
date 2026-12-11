import { edgePosition } from './trajectory.js'

// Only horizontal movement on measured nodes. Depth and vertical drift belong
// to their children, so transforms can't feed back into next frame's bounds.
const selectors = [
  '.inside .page-lead > div',
  '.inside .page-lead figure',
  '.inside .reading article',
  '.inside #scorecard tbody tr',
  '.inside .further a',
  '.inside .checklist label',
  '.inside .checklist .actions',
  '.inside .flow > div',
  '.inside .pilot-steps > div',
  '.inside .manual-scene h2',
  '.inside .manuals a',
  '.inside .manual-feedback',
  '.inside .bench-top',
  '.inside .workspace',
  '.inside .bench-bottom',
  '.inside .exit-demo',
  '.inside .form-back',
  '.inside .sheet',
  'footer .horizon > div',
  'footer .site-end > *',
  'footer .base-line',
].join(',')

export function collectReveals() {
  const subjects = Array.from(document.querySelectorAll(selectors), (node) => {
    const row = Array.prototype.indexOf.call(node.parentNode.children, node)
    const grouped = node.matches('.manuals a, .site-end > *')
    const side = grouped ? (row < node.parentNode.children.length / 2 ? -1 : 1) : row % 2 ? 1 : -1
    return { node, side, stagger: grouped ? 0.09 * row : 0 }
  })
  const index = Array.from(document.querySelectorAll('.reading-index a'), (link) => ({
    link,
    part: document.getElementById(link.dataset.part),
  }))
  let current
  // Read all bounds before touching styles. The caller owns the RAF.
  return function sample(height, lag, live) {
    const position = Math.max(0, scrollY)
    const remaining = document.documentElement.scrollHeight - height - position
    const edges = live
      ? subjects.map(({ node, stagger }) =>
          edgePosition(node.getBoundingClientRect(), height, lag, position, remaining, stagger),
        )
      : []
    const active =
      index.findLast(({ part }) => part.getBoundingClientRect().top <= height * 0.32) || index[0]
    return function paint() {
      if (active !== current) {
        current?.link.removeAttribute('aria-current')
        active?.link.setAttribute('aria-current', 'location')
        current = active
      }
      subjects.forEach((s, i) => {
        const edge = (edges[i] || 0) * s.side
        if (edge === s.edge) return
        s.edge = edge
        if (!edge) {
          s.node.removeAttribute('data-reveal')
          s.node.style.removeProperty('--wing')
          s.node.style.removeProperty('--veil-edge')
          return
        }
        if (!s.node.hasAttribute('data-reveal')) s.node.setAttribute('data-reveal', '')
        s.node.style.setProperty('--wing', edge.toFixed(4))
        s.node.style.setProperty('--veil-edge', Math.abs(edge).toFixed(4))
      })
    }
  }
}
