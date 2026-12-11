import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// The model is an illustration of one die, built as independently movable layers.
// Sizes are scene units. It is intentionally unsuited to manufacturing.
const TAU = Math.PI * 2
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
function rnd(seed = 5407) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function machinedSurface() {
  const size = 512,
    values = new Uint8Array(size * size),
    random = rnd()
  for (let j = 0; j < size; j++) {
    let streak = random() * 33,
      scratch = 0
    for (let i = 0; i < size; i++) {
      if (random() > 0.998) scratch = 64
      scratch *= 0.96
      values[j * size + i] = 93 + streak + random() * 42 + scratch
    }
  }
  const texture = new T.DataTexture(values, size, size, T.RedFormat)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(0.9, 2)
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

// Soft window banks and the gold light from the open bay reflected in the steel.
function foundryEnvironment() {
  const w = 512,
    h = 256,
    data = new Float32Array(w * h * 4)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h,
        i = (y * w + x) * 4
      let light = 0.08 + 0.2 * Math.pow(Math.sin(9 * u + 1.2), 4) + 0.4 * Math.max(0, v - 0.47)
      if (v > 0.7) light += 0.65
      if (v < 0.42) light *= 0.58
      const sky =
        v > 0.52 && v < 0.8 && ((u > 0.09 && u < 0.29) || (u > 0.7 && u < 0.86))
          ? Math.sin(u * 259) > -0.8
            ? 3.3
            : 0.3
          : 0
      const stripe = Math.pow(Math.max(0, Math.cos(u * 39 + 0.1)), 30) * (v > 0.4 && v < 0.73 ? 3.0 : 0)
      const warm =
        (u > 0.36 && u < 0.485 && v > 0.445 && v < 0.75 ? 3.4 : 0) +
        (u > 0.905 && u < 0.986 && v > 0.38 && v < 0.78 ? 4.8 : 0) +
        3.2 * Math.exp(-Math.pow((v - 0.42) * 26, 2)) * Math.pow(Math.cos(u * 7), 6)
      data[i] = light * 0.79 + sky * 0.8 + stripe + warm * 1.6
      data[i + 1] = light * 0.96 + sky * 0.95 + stripe + warm * 0.74
      data[i + 2] = light * 1.14 + sky + stripe + warm * 0.29
      data[i + 3] = 1
    }
  const map = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.needsUpdate = true
  return map
}
function labelTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 208
  const g = canvas.getContext('2d'),
    random = rnd()
  for (let j = 0; j < 208; j++) {
    const c = 196 + random() * 39
    g.fillStyle = 'rgb(' + c + ',' + c * 0.96 + ',' + c * 0.9 + ')'
    g.fillRect(0, j, 1024, 1)
  }
  g.font = 'bold 109px "IBM Plex Mono", monospace'
  g.fillStyle = '#1c2226'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('D-417   REV C', 512, 106)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function perimeter(shape, w, d, r, x = 0, z = 0) {
  const a = x - w / 2,
    b = x + w / 2,
    c = z - d / 2,
    e = z + d / 2
  shape.moveTo(a + r, c)
  shape.lineTo(b - r, c)
  shape.quadraticCurveTo(b, c, b, c + r)
  shape.lineTo(b, e - r)
  shape.quadraticCurveTo(b, e, b - r, e)
  shape.lineTo(a + r, e)
  shape.quadraticCurveTo(a, e, a, e - r)
  shape.lineTo(a, c + r)
  shape.quadraticCurveTo(a, c, a + r, c)
  shape.closePath()
  return shape
}
function milled(w, h, d, holes = [], bevel = 0.035, r = 0.12) {
  const profile = perimeter(new T.Shape(), w, d, r)
  for (const [x, z, r, depth] of holes) {
    const hole = new T.Path()
    if (depth) perimeter(hole, r, depth, Math.min(0.12, depth * 0.25), x, -z)
    else hole.absarc(x, -z, r, 0, TAU, true)
    profile.holes.push(hole)
  }
  const geo = new T.ExtrudeGeometry(profile, {
    depth: h - 2 * bevel,
    steps: 1,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    curveSegments: 8,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, -h / 2 + bevel, 0)
  return geo
}
// Drawn sheet with a raised centre, rounded swage and two pressed ribs.
function formedSheet() {
  const nx = 72,
    nz = 42,
    verts = [],
    uv = [],
    idx = []
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const u = i / nx,
        v = j / nz,
        x = (u - 0.5) * 4.06,
        z = (v - 0.5) * 2.28
      const edge = Math.max(Math.abs(x) - 1.78, 0)
      const angle = Math.sqrt(Math.max(0, 0.25 * 0.25 - edge * edge))
      const Z = z * (0.89 + angle * 0.44)
      const f = Math.pow(Math.abs(x / 1.59), 5) + Math.pow(Math.abs(Z / 0.83), 5)
      const y =
        0.46 * (1 - smooth(0.18, 0.93, f)) +
        0.045 * (1 - smooth(0.97, 1.48, f)) +
        0.075 * Math.exp(-Math.pow((Math.abs(x) - 0.89) * 10, 2)) * (1 - smooth(0.38, 0.66, Math.abs(Z)))
      verts.push(x, y, Z)
      uv.push(u, v)
      if (i < nx && j < nz) {
        const a = j * (nx + 1) + i,
          b = a + nx + 1
        idx.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function makeTool() {
  const model = new T.Group(),
    surface = machinedSurface(),
    tag = labelTexture()
  const alloy = (color, metalness, roughness, bumpScale = 0.006) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, bumpMap: surface, bumpScale })
  const cast = alloy(0x475b66, 0.78, 0.385, 0.028),
    chrome = alloy(0xd6d7d3, 0.96, 0.165),
    bright = alloy(0x8e9aa2, 0.92, 0.255),
    steel = alloy(0x737b80, 0.84, 0.31, 0.015),
    edge = alloy(0xa0a5a9, 0.9, 0.23),
    bronze = alloy(0xe29a55, 0.9, 0.24),
    dark = alloy(0x25292b, 0.68, 0.34),
    shadow = alloy(0x101416, 0.4, 0.48),
    panel = alloy(0xd1d2cd, 0.83, 0.24)
  panel.side = T.DoubleSide
  const label = new T.MeshStandardMaterial({ map: tag, metalness: 0.38, roughness: 0.45 })
  const night = { value: 0 },
    glint = { value: 0 },
    wireMix = { value: 0 }
  const ink = { value: 1 }
  // Keep the grain anchored to the machined faces as the camera moves.
  // A grazing-angle pass fades in when the engineering layers separate.
  for (const material of [cast, chrome, bright, steel, edge, bronze, panel, label]) {
    material.onBeforeCompile = (shader) => {
      if (material === label) {
        shader.uniforms.lettering = ink
        shader.fragmentShader =
          'uniform float lettering;\n' +
          shader.fragmentShader.replace(
            '#include <map_fragment>',
            '#include <map_fragment>\n diffuseColor.rgb = mix(vec3(.66,.59,.49),diffuseColor.rgb,lettering);',
          )
      }
      Object.assign(shader.uniforms, {
        night,
        glint,
        wireMix,
        grainMap: { value: surface },
        grainScale: {
          value: material === cast ? 1 : material === steel ? 0.57 : material === label ? 0.08 : 0.27,
        },
      })
      shader.vertexShader =
        'varying vec3 diePosition;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n diePosition=position;',
        )
      shader.fragmentShader =
        `
        uniform float night,glint,wireMix,grainScale;
        uniform sampler2D grainMap;
        varying vec3 diePosition;
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec2 surfaceUV = vec2(diePosition.x+diePosition.z*.43,diePosition.y+diePosition.z*.63);
        float fine=texture2D(grainMap,surfaceUV*vec2(.11,.48)).r-.505;
        float marks=texture2D(grainMap,surfaceUV.yx*vec2(.028,.071)).r-.505;
        float mill=texture2D(grainMap,surfaceUV*vec2(.015,.024)).r-.505;
        float worn=clamp((fine*.99+marks*.42+mill*.34)*3.5,-.52,.61);
        float grazing=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
        float falloff=1.-smoothstep(-2.7,2.25,diePosition.x+diePosition.z*.3);
        float reflection=.45+.53*pow(sin(1.54*diePosition.x+diePosition.z*.81+.4),2.);
        vec3 reflected=mix(vec3(.68,.79,.94),vec3(1.25,.89,.61),falloff);
        reflected=mix(reflected,vec3(.84,.9,1.),night);
        outgoingLight*=reflected*(.74+reflection*.42+grainScale*worn*1.12);
        outgoingLight+=vec3(.24,.091,.04)*smoothstep(.31,.62,worn)*grainScale*(1.-night);
        float strip=1.-smoothstep(.0,.76,abs(diePosition.x+diePosition.y*.21-glint));
        outgoingLight+=vec3(1.,.63,.31)*strip*(.1+grazing*1.35)*(1.-night);
        float survey = smoothstep(.37,.64,night)*(1.-smoothstep(.76,1.,night));
        outgoingLight*=mix(1.,.23,night)*(1.-survey*.86);
        outgoingLight+=grazing*mix(vec3(1.,.56,.17),vec3(.9,.94,1.),night)*(.19+(.97*wireMix));
        #include <opaque_fragment>`,
        )
    }
  }
  const wire = new T.LineBasicMaterial({
    color: 0xd7e2e8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const wireHot = new T.LineBasicMaterial({
    color: 0xff9957,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const parts = []
  function layer(offset, delay = 0) {
    const group = new T.Group()
    model.add(group)
    parts.push({ group, offset, delay, batches: new Map(), outlines: [], heat: [] })
  }
  function place(geo, mat, x, y, z, outline = false, rotation = null) {
    const last = parts.at(-1)
    if (rotation) geo.rotateX(rotation)
    geo.translate(x, y, z)
    if (outline) {
      const edges = new T.EdgesGeometry(geo, outline === 2 ? 8 : 18)
      ;(mat === panel ? last.heat : last.outlines).push(edges)
    }
    if (!last.batches.has(mat)) last.batches.set(mat, [])
    last.batches.get(mat).push(geo.index ? geo.toNonIndexed() : geo)
  }
  const box = (x, y, z, w, h, d, m, r = 0.025, outline = false) =>
    place(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z, outline)
  const post = (x, y, z, r, h, m, axis = 0, sides = 40) =>
    place(new T.CylinderGeometry(r, r, h, sides), m, x, y, z, false, axis)
  const seat = (x, y, z, r = 0.103, front = false) => {
    const dir = front ? Math.PI / 2 : 0
    const p = (a, b, m, s = 32) => post(x, y + (front ? 0 : a), z + (front ? a : 0), b, 0.012, m, dir, s)
    p(0, r, shadow)
    p(0.007, r * 0.79, steel)
    p(0.014, r * 0.48, shadow, 6)
  }
  const supports = [
    [-2.5, 1.24],
    [2.5, 1.24],
    [-2.5, -1.24],
    [2.5, -1.24],
  ]
  const holes = supports.map(([x, z]) => [x, z, 0.25])
  const cuts = [
    [-1.45, 1.53, 0.093],
    [1.45, 1.53, 0.093],
    [-1.45, -1.53, 0.093],
    [1.45, -1.53, 0.093],
    [0, 1.53, 0.09],
    [0, -1.53, 0.09],
  ]
  layer(-1.43)
  place(milled(6.78, 0.37, 4.02, [...holes, ...cuts], 0.047), steel, 0, -1.91, 0, 2)
  place(milled(6.26, 0.75, 3.65, [...holes, ...cuts], 0.056), cast, 0, -1.345, 0, 2)
  place(milled(6.19, 0.09, 3.59, holes, 0.018), edge, 0, -0.93, 0, true)
  for (const x of [-2.62, -1.98, 1.98, 2.62]) {
    box(x, -1.415, 1.886, 0.29, 0.37, 0.018, shadow, 0.008)
    box(x, -1.39, 1.902, 0.19, 0.27, 0.012, dark, 0.004)
    seat(x, -1.36, 1.912, 0.092, true)
  }
  for (const x of [-2.57, -1.72, -0.95, 0.95, 1.72, 2.57]) seat(x, -1.9, 2.061, 0.084, true)
  for (const [x, z] of supports) {
    post(x, -0.825, z, 0.376, 0.12, dark)
    post(x, -0.77, z, 0.355, 0.092, bronze)
    post(x, -0.68, z, 0.316, 0.126, bright)
    post(x, 0.038, z, 0.229, 1.49, chrome)
    post(x, 0.768, z, 0.22, 0.06, edge)
    post(x, 0.8, z, 0.19, 0.007, bright)
    for (const y of [-0.605, -0.552, 0.486, 0.52]) post(x, y, z, 0.232, 0.017, dark)
  }
  for (const [x, z] of cuts) seat(x, -0.883, z, 0.107)
  box(0, -1.345, 1.899, 2.69, 0.542, 0.05, dark, 0.025)
  box(0, -1.341, 1.933, 2.63, 0.505, 0.05, bright, 0.024)
  place(new T.PlaneGeometry(2.57, 0.489), label, 0, -1.341, 1.96)
  for (const x of [-1.215, 1.215]) for (const y of [-1.507, -1.174]) seat(x, y, 1.969, 0.041, true)
  layer(-0.76, 0.07)
  const cutCorners = [
    [-1.91, -1.09, 0.085],
    [-1.91, 1.09, 0.085],
    [1.91, 1.09, 0.085],
    [1.91, -1.09, 0.085],
  ]
  place(milled(4.37, 0.36, 2.72, cutCorners, 0.034), steel, 0, -0.697, 0, 2)
  place(milled(4.21, 0.21, 2.59, [[0, 0, 2.95, 1.52], ...cutCorners], 0.026), bright, 0, -0.407, 0, 2)
  for (const [x, z] of cutCorners) seat(x, -0.297, z, 0.095)
  for (const x of [-1.83, -1.15, 1.15, 1.83]) seat(x, -0.692, 1.397, 0.082, true)
  for (const x of [-1.6, 1.6]) box(x, -0.84, 0, 0.47, 0.185, 2.93, dark)
  layer(-0.12, 0.125)
  place(formedSheet(), panel, 0, -0.286, 0, 2)
  for (const x of [-1.78, 1.78]) for (const z of [-0.86, 0.86]) post(x, -0.284, z, 0.069, 0.012, dark)
  layer(0.57, 0.02)
  place(milled(4.19, 0.212, 2.57, [[0, 0, 3.08, 1.6], ...cutCorners], 0.025), bright, 0, 0.79, 0, 2)
  place(milled(4.48, 0.35, 2.81, cutCorners, 0.04), steel, 0, 1.077, 0, 2)
  box(0, 0.892, 0, 2.96, 0.44, 1.48, cast, 0.12, true)
  for (const x of [-1.92, -1.24, -0.38, 0.38, 1.24, 1.92]) seat(x, 1.065, 1.45, 0.068, true)
  layer(1.37)
  const cutouts = [
    [-1.39, 0, 0.78, 1.53],
    [1.39, 0, 0.78, 1.53],
    [0, 0, 0.65, 1.02],
  ]
  place(milled(6.32, 0.469, 3.64, [...holes, ...cuts, ...cutouts], 0.049), cast, 0, 1.558, 0, 2)
  place(milled(6.22, 0.08, 3.52, [...holes, ...cuts, ...cutouts], 0.013), bright, 0, 1.83, 0, 2)
  place(milled(5.98, 0.086, 3.54, holes, 0.015), edge, 0, 1.285, 0, true)
  for (const x of [-2.64, -1.32, 1.32, 2.64]) seat(x, 1.553, 1.875, 0.104, true)
  for (const [x, z] of supports) {
    post(x, 1.213, z, 0.367, 0.13, dark)
    post(x, 1.13, z, 0.33, 0.09, bronze)
    post(x, 0.91, z, 0.281, 0.38, bright)
    post(x, 0.712, z, 0.3, 0.063, bronze)
    post(x, 0.677, z, 0.249, 0.015, shadow)
    post(x, 1.877, z, 0.297, 0.025, steel)
    seat(x, 1.894, z, 0.179)
  }
  for (const [x, z] of cuts) seat(x, 1.882, z, 0.102)
  for (const x of [-2.34, 2.34]) for (const z of [-0.43, 0.43]) seat(x, 1.88, z, 0.128)
  // One draw call per material and moving layer, including all fasteners.
  for (const { group, batches, outlines, heat } of parts) {
    for (const [m, items] of batches) {
      const g = mergeGeometries(items)
      group.add(new T.Mesh(g, m))
      items.forEach((a) => a.dispose())
    }
    batches.clear()
    for (const [edges, material] of [
      [outlines, wire],
      [heat, wireHot],
    ])
      if (edges.length) {
        group.add(new T.LineSegments(mergeGeometries(edges), material))
        edges.forEach((g) => g.dispose())
      }
  }
  const silver = new T.Color(0xd1d2cd),
    copper = new T.Color(0xee763e),
    amber = new T.Color(0xc3430c)
  const update = (p, enter, inscription = 1) => {
    label.color.setScalar(0.92 + 0.08 * inscription)
    ink.value = inscription
    for (const { group, offset, delay } of parts)
      group.position.y = offset * smooth(0.112 + delay, 0.6 + delay * 0.64, p)
    const edgeMix = smooth(0.315, 0.615, p)
    night.value = edgeMix
    wireMix.value = smooth(0.34, 0.59, p)
    glint.value = 6 - 12 * smooth(0.208, 0.5, p) - 12 * (1 - smooth(0.38, 0.95, enter))
    wire.opacity = edgeMix * 0.93
    wireHot.opacity = edgeMix * 0.95
    panel.color.lerpColors(silver, copper, edgeMix)
    panel.emissive.copy(amber).multiplyScalar(0.64 * edgeMix)
  }
  return { model, update, env: foundryEnvironment(), surface, tag }
}
