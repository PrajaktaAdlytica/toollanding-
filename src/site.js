// Keep ordinary addressable routes online and equivalent fragment routes in the standalone build.
export const offline = location.protocol === 'file:'
export const href = (path) => (offline ? '#' + path : path)
export function address() {
  const url = offline
    ? new URL(
        location.hash.startsWith('#/') ? location.hash.slice(1) : '/' + location.hash,
        'https://preview.invalid',
      )
    : new URL(location.href)
  return {
    path: url.pathname.replace(/\/$/, '') || '/',
    query: url.searchParams,
    section: url.hash.slice(1),
  }
}
export const items = [
  [
    'Die Dossier',
    'die-dossier',
    'Find the signed revision',
    'A June change supersedes the April setup. Keep the original note beside the signed card.',
    'DC-417',
    '12 JUN',
  ],
  [
    'Press Review',
    'press-review',
    'Compare the presses',
    'P-14 has a record for Rev C. P-22’s last trace still names Rev B. Ask for the missing cycle.',
    'LT-22',
    '18 APR',
  ],
  [
    'Trial Log',
    'trial-log',
    'Track the exception',
    'An inspection attachment is missing from the trial index. Jo Ellis will follow up with the sending plant.',
    'TL-042',
    '17 MAY',
  ],
  [
    'Transfer File',
    'transfer-file',
    'Prepare the handoff',
    'Send the accepted setup with an index of its sources. Keep the P-22 question open until engineering resolves it.',
    'D-417',
    'EAST PLANT',
  ],
]
export const menuGroups = [
  [
    'Products',
    [
      ['All products', '/products'],
      ...items.map((i) => [i[0], '/products/' + i[1]]),
      ['Sample workspace', '/demo'],
    ],
  ],
  [
    'Platform',
    [
      ['How it works', '/platform'],
      ['Why transfers stall', '/why-change'],
      ['Records and permissions', '/trust'],
    ],
  ],
  [
    'Solutions',
    [
      ['All workflows', '/solutions'],
      ['Plant relocation', '/solutions/plant-relocation'],
      ['Engineering review', '/solutions/engineering-review'],
      ['Toolroom handoff', '/solutions/toolroom-handoff'],
      ['Team roles', '/#solutions'],
    ],
  ],
  [
    'Resources',
    [
      ['Field guides', '/resources'],
      ['Annotated case', '/resources/two-presses'],
      ['Pilot checklist', '/resources/pilot-checklist'],
      ['Evaluation scorecard', '/results'],
      ['Guided demo', '/request-demo'],
    ],
  ],
  [
    'Company',
    [
      ['About ToolLanding', '/about'],
      ['Team', '/about#team'],
      ['Contact', '/contact'],
      ['Pricing', '/pricing'],
      ['Paid pilot', '/pilot'],
      ['Privacy', '/privacy'],
      ['Terms', '/terms'],
    ],
  ],
]
export const cases = [
  {
    id: 'TL-041',
    die: 'D-417',
    from: 'West',
    to: 'East',
    reviewer: 'Maya Chen',
    name: 'An older trace',
    press: 'P-14 / P-22',
    need: 'Request a P-22 trace for Rev C. Its April cycle predates the signed June card.',
    files: [
      ['18 Apr', 'LT-22', 'Rev B · P-22'],
      ['12 Jun', 'DC-417', 'Rev C · Signed'],
      ['19 Jun', 'PR-14', 'Rev C · P-14'],
    ],
  },
  {
    id: 'TL-042',
    die: 'D-508',
    from: 'North',
    to: 'East',
    reviewer: 'Alex Rao',
    name: 'A missing revision',
    press: 'P-31',
    need: 'The May note mentions Rev E. Jo Ellis needs the signed page and the missing trial attachment.',
    files: [
      ['21 Feb', 'DC-508', 'Rev D · Signed'],
      ['03 May', 'RN-508', 'Rev E · Unsigned'],
      ['17 May', 'Trial index', 'Attachment missing'],
    ],
  },
]
export function saveFile(name, body) {
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
