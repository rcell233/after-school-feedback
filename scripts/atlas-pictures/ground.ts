// The town as it is painted on the road: houses, water and green as flat shapes in a few quiet tones, and nothing else.
// Everything is laid out from the survey the walkers themselves go by, on whole cells, for any size and any quarter turn.
import {bounds, lotArea, shape, type Footprint, type Polygon} from '../../src/city/blueprint'
import {platformZ, railAxis} from '../../src/city/shimoPorts'
import type {V2} from '../../src/engine/math'
import type {Game} from '../../src/world/game'
import type {District} from '../../src/world/layout'
import type {Mode, Place} from '../../src/world/types'
import {global, leaf, planFor, street, towerBase} from '../../src/ui/cartography'
import {pen, sheet as canvas, type Pix} from '../../src/ui/pix'

/** Of a drawn sheet: its size in cells, the point of the district in its upper left corner, cells to a metre, and quarter turns of the lens. */
export interface Sheet { w: number, h: number, x: number, y: number, k: number, side: number }
export interface Plan extends Sheet { pix: Pix }

const C = [1, 0, -1, 0], S = [0, 1, 0, -1]
const turned = (side: number, X: number, Z: number): V2 => [X * C[side] - Z * S[side], X * S[side] + Z * C[side]]
/** Metres of the district to cells of a sheet. */
export const onto = (s: Sheet, X: number, Z: number): V2 => { const [u, v] = turned(s.side, X, Z); return [(u - s.x) * s.k, (v - s.y) * s.k] }
/** And back. */
export const from = (s: Sheet, x: number, y: number): V2 => { const q = s.side, u = x / s.k + s.x, v = y / s.k + s.y; return [u * C[q] + v * S[q], v * C[q] - u * S[q]] }

/** What a cell can be. The order is the order of the tones below. */
const LAND = 1, WAY = 2, HOUSE = 3, EDGE = 4, GREEN = 5, WATER = 6, SAND = 7, MARK = 8, ROOM = 9, WALL = 10, THING = 11
type Tones = readonly string[]
const tones: Record<'day' | 'night', Tones> = {
  //     land       way        house      edge       green      water      sand       mark       room       wall       thing
  day: ['#757ba5', '#9ba1c6', '#5f658f', '#535981', '#6f938f', '#6f9fc4', '#a9a3b4', '#cfd2e8', '#8b91b8', '#dcdff2', '#6b7199'],
  night: ['#41466c', '#5a608b', '#313556', '#292d4a', '#37535f', '#2f4d7e', '#5f5c78', '#8388b4', '#50557f', '#a9acd0', '#3b3f63'],
}
class Cells {
  readonly on: Uint8Array
  constructor(readonly s: Sheet) { this.on = new Uint8Array(s.w * s.h) }
  /** A polygon in metres of the district. Cells whose middle lies inside belong to it. */
  fill(area: Footprint, ink: number, only?: number) {
    const {s, on} = this, p = shape(area).map(([x, z]) => onto(s, x, z)), n = p.length
    let a = Infinity, b = -Infinity
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1] }
    const cut: number[] = []
    for (let y = Math.max(0, Math.ceil(a - .5)); y <= Math.min(s.h - 1, Math.floor(b - .5)); y++) {
      const v = y + .5
      cut.length = 0
      for (let i = 0, j = n - 1; i < n; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if (yi > v !== yj > v) cut.push((xj - xi) * (v - yi) / (yj - yi) + xi) }
      cut.sort((m, o) => m - o)
      for (let i = 0; i + 1 < cut.length; i += 2) {
        const l = Math.max(0, Math.ceil(cut[i] - .5)), r = Math.min(s.w, Math.ceil(cut[i + 1] - .5))
        if (r <= l) continue
        const row = y * s.w
        if (only === undefined) on.fill(ink, row + l, row + r); else for (let x = row + l; x < row + r; x++) if (on[x] === only) on[x] = ink
      }
    }
  }
  /** Dashes along a line, `fat` cells wide. */
  dash(path: V2[], ink: number, fat: number, lit: number, gap: number) {
    const {s, on} = this
    let run = 0
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [onto(s, ...path[i - 1]), onto(s, ...path[i])], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])))
      for (let k = 0; k < n; k++, run++) {
        if (run % (lit + gap) >= lit) continue
        const x = Math.floor(a[0] + (b[0] - a[0]) * k / n - (fat - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * k / n - (fat - 1) / 2)
        for (let v = y; v < y + fat; v++) for (let u = x; u < x + fat; u++) if (u >= 0 && v >= 0 && u < s.w && v < s.h) on[v * s.w + u] = ink
      }
    }
  }
  /** One colour for every kind of cell. */
  print(c: Tones): Pix {
    const {s, on} = this, p = canvas(s.w, s.h), d = pen(p), img = d.createImageData(s.w, s.h), out = new Uint32Array(img.data.buffer)
    const map = Uint32Array.from([0, ...c.map(hex => { const n = parseInt(hex.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0 })])
    for (let i = 0; i < on.length; i++) if (on[i]) out[i] = map[on[i]]
    d.putImageData(img, 0, 0)
    return p
  }
}

const box = (a: number, b: number, c: number, d: number): Footprint => [a, b, c, d]
/** Sea and rivers, and the slopes nobody walks on. */
const nature: Record<string, [ink: number, area: Footprint][]> = {
  ochano: [[WATER, box(-500, 500, -55.361, -31.9)], [GREEN, box(-500, 500, -63.9, -55.361)]],
  hakkei: [
    [WATER, [[-51.32, -500], [500, -500], [500, 38.6], [72.1, 38.6], [68.42, 12.18], [59.03, 18.69], [46.79, 18.69], [46.79, 73.9], [37.42, 73.9], [37.42, -36.562], [-51.32, -36.562]]],
    [GREEN, box(-223, -128, -97, 45)], [GREEN, box(-102.4, -58.96, -111, -51.7)],
  ],
  enoshima: [
    [WATER, box(-500, 500, -546, -20.12)], [WATER, [[-27.27, -26.345], [-8.84, -26.345], [-8.84, 54.125], [-26.58, 67.259]]],
    [GREEN, [[-84, -133], [-30, -132], [-7, -157], [5, -193], [11, -222], [-7, -238], [-37, -247], [-64, -234], [-82, -211], [-95, -172]]],
  ],
}
/** The lines that run above the ground. */
const tracks: Record<string, [id: Place, a: number, b: number, z: number[]]> = {
  hakkei: ['kk50', -145, 127, [-4.34, 4.34]], shimokita: ['platform', -75, 96, [-1, 1]], ochano: ['jc03', -170, 170, [4.34]], enoshima: ['oe16', -12.2, 95, [-4.34, 4.34]],
}
const leafy = /flower|pine|tree|garden|hedge|bed|植|木|林|欅|花壇|生垣|アジサイ/, planted = /park|garden|shrine|summit|trail|planted/
/** The school is one plot in the survey; its houses are the rooms that are known. */
const school: Place[] = ['foyer', 'gallery', 'flight', 'hall', 'school', 'clinic', 'festival']
const roomArea = (id: Place, [l, r, n, s]: readonly number[]): Polygon => id === 'train' ? [[l, n], [r, n], [r, s], [l, s]] : [global(id, [l, n]), global(id, [r, n]), global(id, [r, s]), global(id, [l, s])]

function town(q: Cells, d: District) {
  const t = d.town!, {k} = q.s
  for (const [ink, area] of nature[d.name] ?? []) q.fill(area, ink)
  for (const a of t.land) q.fill(a, LAND)
  for (const p of t.paving) q.fill(p.area, planted.test(p.kind) ? GREEN : /sand/.test(p.kind) ? SAND : /yard|gravel|works|entry|court/.test(p.kind) ? LAND : WAY)
  for (const l of t.lots) q.fill(lotArea(l), HOUSE)
  for (const o of t.solids) {
    const [l, r, n, s] = bounds(o.area)
    if (Math.max(r - l, s - n) * k < 2.4) continue
    if (o.kind.includes('秀華高校')) { q.fill(o.area, LAND); for (const id of school) { const b = planFor(id)?.b; if (b) q.fill(roomArea(id, b), HOUSE) } } else if (Math.min(r - l, s - n) > 2.1) q.fill(o.area, leafy.test(o.kind) ? GREEN : HOUSE)
  }
  const line = tracks[d.name]
  if (line) for (const z of line[3]) {
    const [id, a, b] = line, path: V2[] = id === 'platform' ? [a, -28.246, -26, -24, -22, -20, -18, -15.954, b].map(x => global(id, [x, railAxis(-x, z) - platformZ])) : [global(id, [a, z]), global(id, [b, z])]
    q.dash(path, MARK, k > 2.6 ? 2 : 1, k > 2.6 ? 7 : 4, k > 2.6 ? 5 : 3)
  }
  // The side of a house that is seen from here.
  const {on, s: {w, h}} = q
  for (let i = 0; i < w * (h - 1); i++) if (on[i] === HOUSE && on[i + w] !== HOUSE && on[i + w] !== EDGE) on[i] = EDGE
}
function floor(q: Cells, d: District, layer: string, g?: Game) {
  const ids = leaf(d, layer), {on, s} = q, {w, h, k} = s, thick = k > 12 ? 2 : 1
  for (const id of ids) { const r = planFor(id, g); if (r?.b) for (const f of (layer === towerBase ? r.ground : r.floor) ?? [r.b]) q.fill(roomArea(id, f), ROOM) }
  for (const id of ids) for (const b of planFor(id, g)?.blocks ?? []) q.fill(roomArea(id, b), THING, ROOM)
  // Walls stand round whatever is floor, and are open where one can go through.
  const doors = d.joins.filter(j => ids.includes(j.from) || ids.includes(j.to)).map(j => onto(s, j.x, j.z)), open = (.62 * k) ** 2, inner = (v: number) => v === ROOM || v === THING, rim: number[] = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (on[y * w + x]) continue
    let near = false
    for (let v = Math.max(0, y - thick); v <= Math.min(h - 1, y + thick) && !near; v++) for (let u = Math.max(0, x - thick); u <= Math.min(w - 1, x + thick); u++) if (inner(on[v * w + u])) { near = true; break }
    if (near && !doors.some(p => (p[0] - x - .5) ** 2 + (p[1] - y - .5) ** 2 < open)) rim.push(y * w + x)
  }
  for (const i of rim) on[i] = WALL
}

/** The ground a sheet covers, in metres of the picture: left, right, top, bottom. */
export function extent(d: District, layer: string, side = 0): [number, number, number, number] {
  const areas: Footprint[] = layer === street && d.town ? [d.town.extent] : leaf(d, layer).flatMap(id => { const b = planFor(id)?.b; return b ? [roomArea(id, b)] : [] })
  const p = areas.flatMap(a => shape(a).map(([x, z]) => turned(side, x, z))), xs = p.map(q => q[0]), ys = p.map(q => q[1])
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
}
const drawn = new Map<string, {p: Plan, used: number}>()
let clock = 0
/** The sheet of a town or a floor. Round it are `pad` cells, so that the sea does not end before the picture does. */
export function plan(d: District, layer: string, k: number, mode: Mode, side: number, pad: V2, g?: Game): Plan {
  const id = [d.name, layer, k, mode === 'night', side, pad, layer === street ? '' : leaf(d, layer).map(i => planFor(i, g)?.blocks?.length)].join()
  let f = drawn.get(id)
  if (!f) {
    const [l, r, t, b] = extent(d, layer, side), x = Math.floor(l * k) - pad[0], y = Math.floor(t * k) - pad[1], s: Sheet = {w: Math.ceil(r * k) + pad[0] - x, h: Math.ceil(b * k) + pad[1] - y, x: x / k, y: y / k, k, side}, q = new Cells(s)
    if (layer === street) town(q, d); else floor(q, d, layer, g)
    drawn.set(id, f = {p: {...s, pix: q.print(tones[mode === 'night' ? 'night' : 'day'])}, used: 0})
    let sum = [...drawn.values()].reduce((n, {p}) => n + p.w * p.h, 0)
    while (sum > 12e6 && drawn.size > 1) { const [old, was] = [...drawn].filter(e => e[1] !== f).reduce((a, b) => b[1].used < a[1].used ? b : a); drawn.delete(old); sum -= was.p.w * was.p.h }
  }
  f.used = ++clock
  return f.p
}
/** Is that sheet ready to be shown at once? */
export const ready = (d: District, layer: string, k: number, mode: Mode, side: number, pad: V2) => [...drawn.keys()].some(id => id.startsWith([d.name, layer, k, mode === 'night', side, pad].join()))

