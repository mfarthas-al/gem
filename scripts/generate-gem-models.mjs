/**
 * Generates faceted gemstone GLB models from real cut proportions.
 *
 *   node scripts/generate-gem-models.mjs
 *
 * Output: public/models/<cut>.glb
 *
 * Each model is a closed, flat-shaded (non-indexed) mesh centred on the origin,
 * girdle on the XZ plane, table facing +Y, longest dimension = 2 units.
 * No dependencies — the GLB container is written by hand.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models')
mkdirSync(OUT, { recursive: true })

/* ------------------------------------------------------------------ vectors */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const len = (a) => Math.hypot(a[0], a[1], a[2])
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

/* --------------------------------------------------------------- mesh build */
class MeshBuilder {
  constructor() { this.pos = []; this.nrm = []; this.uv = null }
  /** Adds a triangle. `n` forces a shared facet normal (flat facet look). Winding is fixed to face outward. */
  tri(a, b, c, n, centre = [0, 0, 0]) {
    let fn = cross(sub(b, a), sub(c, a))
    if (len(fn) < 1e-9) return // degenerate
    fn = norm(fn)
    const centroid = scale(add(add(a, b), c), 1 / 3)
    if (dot(fn, sub(centroid, centre)) < 0) { [b, c] = [c, b]; fn = scale(fn, -1) }
    let useN = n ? norm(n) : fn
    if (dot(useN, fn) < 0) useN = scale(useN, -1)
    for (const p of [a, b, c]) { this.pos.push(...p); this.nrm.push(...useN) }
  }
  /** Fan of triangles sharing one plane normal computed from the first, middle and last points. */
  facetFan(apex, ring, centre) {
    const mid = ring[Math.floor(ring.length / 2)]
    const n = cross(sub(ring[0], apex), sub(ring[ring.length - 1], apex))
    const n2 = len(n) < 1e-9 ? cross(sub(ring[0], apex), sub(mid, apex)) : n
    for (let k = 0; k < ring.length - 1; k++) this.tri(apex, ring[k], ring[k + 1], n2, centre)
  }
  quad(a, b, c, d, centre) {
    const n = add(cross(sub(b, a), sub(c, a)), cross(sub(c, a), sub(d, a)))
    this.tri(a, b, c, n, centre)
    this.tri(a, c, d, n, centre)
  }
}

/* ----------------------------------------------------------------- outlines */
// Each returns [x, z] for parameter θ ∈ [0, 2π). Normalised afterwards.
const outlines = {
  round: (t) => [Math.cos(t), Math.sin(t)],
  oval: (t) => [Math.cos(t), 0.72 * Math.sin(t)],
  cushion: (t) => {
    const n = 3.4, c = Math.cos(t), s = Math.sin(t)
    return [Math.sign(c) * Math.abs(c) ** (2 / n), 0.94 * Math.sign(s) * Math.abs(s) ** (2 / n)]
  },
  // Teardrop: pointed tip at +X with a finite tip angle (z ~ θ² near θ = 0)
  pear: (t) => [Math.cos(t), 0.9 * Math.sin(t) * Math.abs(Math.sin(t / 2)) ** 0.85],
}

function normaliseOutline(fn, samples = 720) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity
  for (let i = 0; i < samples; i++) {
    const [x, z] = fn((i / samples) * Math.PI * 2)
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z)
  }
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2
  const s = 2 / Math.max(maxX - minX, maxZ - minZ)
  return (t) => { const [x, z] = fn(t); return [(x - cx) * s, (z - cz) * s] }
}

/* ------------------------------------------------------- brilliant topology */
/**
 * Modified-brilliant faceting on an arbitrary convex outline:
 * table · 8 star · 8 kite (bezel) · 16 upper-girdle · faceted girdle ·
 * 8 pavilion mains · 16 lower-girdle · culet.
 */
function brilliant(outlineFn, p) {
  const {
    N = 8, table = 0.56, crown = 0.3, pavilion = 0.86, girdle = 0.035,
    star = 0.5, lower = 0.78, K = 8, mains = 0,
  } = p
  const O = normaliseOutline(outlineFn)
  const m = new MeshBuilder()
  const yT = girdle / 2, yB = -girdle / 2, yTable = yT + crown, yCulet = yB - pavilion
  const centre = [0, (yTable + yCulet) / 2 * 0.2, 0]
  const at = (theta, frac, y) => { const [x, z] = O(theta); return [x * frac, y, z * frac] }
  const crownY = (f) => yT + crown * (1 - f) / (1 - table)
  const pavY = (f) => yB - pavilion * (1 - f)
  const a = (i) => mains + (i / N) * Math.PI * 2
  const mid = (i) => a(i) + Math.PI / N
  const sFrac = table + (1 - table) * star

  const T = [], S = [], L = []
  for (let i = 0; i < N; i++) {
    T.push(at(a(i), table, yTable))
    S.push(at(mid(i), sFrac, crownY(sFrac)))
    L.push(at(mid(i), lower, pavY(lower)))
  }
  const gTop = (theta) => at(theta, 1, yT)
  const gBot = (theta) => at(theta, 1, yB)
  const culet = [0, yCulet, 0]
  const tableCentre = [0, yTable, 0]

  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, h = (i + N - 1) % N
    // Table
    m.tri(tableCentre, T[i], T[j], [0, 1, 0], centre)
    // Star facet
    m.tri(T[i], T[j], S[i], null, centre)
    // Kite / bezel facet (two triangles, one plane)
    const gA = gTop(a(i))
    m.quad(T[i], S[h], gA, S[i], centre)
    // Upper girdle facets: two half-fans from the star point
    const ringTop = [], ringBot = []
    for (let k = 0; k <= K; k++) {
      const th = a(i) + ((Math.PI * 2) / N) * (k / K)
      ringTop.push(gTop(th)); ringBot.push(gBot(th))
    }
    const half = K / 2
    m.facetFan(S[i], ringTop.slice(0, half + 1), centre)
    m.facetFan(S[i], ringTop.slice(half), centre)
    // Girdle band
    for (let k = 0; k < K; k++) m.quad(ringTop[k], ringBot[k], ringBot[k + 1], ringTop[k + 1], centre)
    // Pavilion main (kite to culet)
    m.quad(culet, L[h], gBot(a(i)), L[i], centre)
    // Lower girdle facets: two half-fans
    m.facetFan(L[i], ringBot.slice(0, half + 1), centre)
    m.facetFan(L[i], ringBot.slice(half), centre)
  }
  return m
}

/* ------------------------------------------------------------ step (emerald) */
function stepCut({ halfL = 1, halfW = 0.72, corner = 0.2, girdle = 0.035 } = {}) {
  const c = corner
  // Octagon outline, counter-clockwise
  const V = [
    [halfL, -halfW + c], [halfL, halfW - c], [halfL - c, halfW], [-halfL + c, halfW],
    [-halfL, halfW - c], [-halfL, -halfW + c], [-halfL + c, -halfW], [halfL - c, -halfW],
  ]
  const m = new MeshBuilder()
  const yT = girdle / 2, yB = -girdle / 2
  const ring = (sx, sz, y) => V.map(([x, z]) => [x * sx, y, z * sz])
  const centre = [0, -0.1, 0]

  // Crown: three steps up to the table
  const crown = [
    ring(1, 1, yT), ring(0.9, 0.87, yT + 0.1), ring(0.8, 0.74, yT + 0.18), ring(0.7, 0.6, yT + 0.23),
  ]
  // Pavilion: four steps down to a keel line
  const pav = [
    ring(1, 1, yB), ring(0.86, 0.8, yB - 0.24), ring(0.7, 0.56, yB - 0.46), ring(0.55, 0.3, yB - 0.64),
    ring(0.38, 0.0, yB - 0.76),
  ]
  const bandRings = (rings) => {
    for (let r = 0; r < rings.length - 1; r++) {
      const A = rings[r], B = rings[r + 1]
      for (let i = 0; i < V.length; i++) {
        const j = (i + 1) % V.length
        m.quad(A[i], A[j], B[j], B[i], centre)
      }
    }
  }
  bandRings(crown)
  bandRings(pav)
  // Girdle
  for (let i = 0; i < V.length; i++) {
    const j = (i + 1) % V.length
    m.quad(crown[0][i], crown[0][j], pav[0][j], pav[0][i], centre)
  }
  // Table
  const top = crown[crown.length - 1]
  const tc = [0, top[0][1], 0]
  for (let i = 0; i < V.length; i++) m.tri(tc, top[i], top[(i + 1) % V.length], [0, 1, 0], centre)
  return m
}

/* ----------------------------------------------------------------- cabochon */
function cabochon({ rx = 1, rz = 0.78, h = 0.72, base = 0.1, seg = 64, rings = 22 } = {}) {
  const m = new MeshBuilder()
  m.uv = []
  const P = (phi, th) => [rx * Math.cos(phi) * Math.cos(th), h * Math.sin(phi), rz * Math.cos(phi) * Math.sin(th)]
  const Nrm = (p) => norm([p[0] / (rx * rx), p[1] / (h * h), p[2] / (rz * rz)])
  const UV = (p) => [p[0] / (2 * rx) + 0.5, p[2] / (2 * rz) + 0.5]
  const push = (p) => { m.pos.push(...p); m.nrm.push(...Nrm(p)); m.uv.push(...UV(p)) }
  const tri = (a, b, c) => {
    const fn = cross(sub(b, a), sub(c, a))
    if (len(fn) < 1e-12) return
    const centroid = scale(add(add(a, b), c), 1 / 3)
    if (dot(fn, centroid) < 0) [b, c] = [c, b]
    push(a); push(b); push(c)
  }
  for (let r = 0; r < rings; r++) {
    const p0 = (r / rings) * (Math.PI / 2), p1 = ((r + 1) / rings) * (Math.PI / 2)
    for (let s = 0; s < seg; s++) {
      const t0 = (s / seg) * Math.PI * 2, t1 = ((s + 1) / seg) * Math.PI * 2
      const a = P(p0, t0), b = P(p0, t1), c = P(p1, t1), d = P(p1, t0)
      tri(a, b, c)
      if (r < rings - 1) tri(a, c, d)
    }
  }
  // Slightly convex base
  const baseC = [0, -base, 0]
  for (let s = 0; s < seg; s++) {
    const t0 = (s / seg) * Math.PI * 2, t1 = ((s + 1) / seg) * Math.PI * 2
    const a = P(0, t0), b = P(0, t1)
    for (const p of [baseC, a, b]) { m.pos.push(...p); m.nrm.push(0, -1, 0); m.uv.push(...UV(p)) }
  }
  return m
}

/* --------------------------------------------------------------- GLB writer */
function writeGLB(file, mesh, name) {
  const pos = new Float32Array(mesh.pos)
  const nrm = new Float32Array(mesh.nrm)
  const uv = mesh.uv ? new Float32Array(mesh.uv) : null
  const count = pos.length / 3
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) {
    min[k] = Math.min(min[k], pos[i + k]); max[k] = Math.max(max[k], pos[i + k])
  }
  const parts = [pos, nrm, ...(uv ? [uv] : [])]
  const bufferViews = [], accessors = []
  let offset = 0
  parts.forEach((arr, i) => {
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: arr.byteLength, target: 34962 })
    accessors.push({
      bufferView: i, componentType: 5126, count, type: i === 2 ? 'VEC2' : 'VEC3',
      ...(i === 0 ? { min, max } : {}),
    })
    offset += arr.byteLength
  })
  const attributes = { POSITION: 0, NORMAL: 1, ...(uv ? { TEXCOORD_0: 2 } : {}) }
  const json = {
    asset: { version: '2.0', generator: 'serendib gem generator' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name }],
    meshes: [{ name, primitives: [{ attributes, mode: 4 }] }],
    buffers: [{ byteLength: offset }],
    bufferViews,
    accessors,
  }
  const pad4 = (n) => (n + 3) & ~3
  const jsonBytes = Buffer.from(JSON.stringify(json))
  const jsonLen = pad4(jsonBytes.length)
  const binLen = pad4(offset)
  const total = 12 + 8 + jsonLen + 8 + binLen
  const out = Buffer.alloc(total)
  out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(total, 8)
  out.writeUInt32LE(jsonLen, 12); out.writeUInt32LE(0x4e4f534a, 16)
  jsonBytes.copy(out, 20); out.fill(0x20, 20 + jsonBytes.length, 20 + jsonLen)
  const binStart = 20 + jsonLen
  out.writeUInt32LE(binLen, binStart); out.writeUInt32LE(0x004e4942, binStart + 4)
  let o = binStart + 8
  for (const arr of parts) { Buffer.from(arr.buffer).copy(out, o); o += arr.byteLength }
  writeFileSync(file, out)
  console.log(`${name.padEnd(10)} ${String(count / 3).padStart(5)} triangles  ${(total / 1024).toFixed(1)} KB`)
}

/* -------------------------------------------------------------------- build */
const models = {
  round: brilliant(outlines.round, { table: 0.56, crown: 0.31, pavilion: 0.98, K: 8 }),
  oval: brilliant(outlines.oval, { table: 0.54, crown: 0.27, pavilion: 1.02, K: 10 }),
  cushion: brilliant(outlines.cushion, { table: 0.55, crown: 0.29, pavilion: 1.0, K: 10, mains: Math.PI / 8 }),
  pear: brilliant(outlines.pear, { table: 0.5, crown: 0.25, pavilion: 0.95, K: 10 }),
  emerald: stepCut(),
  cabochon: cabochon(),
}
for (const [name, mesh] of Object.entries(models)) writeGLB(join(OUT, `${name}.glb`), mesh, name)
