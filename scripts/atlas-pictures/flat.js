// Runs in the page of the game: draws a district or a floor flat, from straight above, the way a printed town map is drawn.
/** Every material in a colour of its own, to see what is what. */
export function raw(m, {k = 10}) {
  const q = m.read({k}), c = document.createElement('canvas'); c.width = q.w; c.height = q.h
  const d = c.getContext('2d'), im = d.createImageData(q.w, q.h), n = {}
  for (let i = 0; i < q.w * q.h; i++) { const id = q.what[i * 4] | 0; n[id] = (n[id] ?? 0) + 1; const h = id * 47 % 360, y = q.what[i * 4 + 3]; const f = t => { const a = (t + h / 60) % 6; return 255 * (.55 + .4 * Math.max(0, Math.min(1, Math.min(a - 0, 4 - a) > 1 ? 1 : Math.min(a, 4 - a)))) * Math.min(1, .55 + y * .05) }; im.data[i * 4] = id ? f(0) : 20; im.data[i * 4 + 1] = id ? f(4) : 20; im.data[i * 4 + 2] = id ? f(2) : 20; im.data[i * 4 + 3] = 255 }
  d.putImageData(im, 0, 0)
  console.log(Object.entries(n).sort((a, b) => b[1] - a[1]).map(([i, v]) => q.marks[i] + ' ' + (i * 47 % 360) + '° ' + (v / k / k).toFixed(0)).join(' | '))
  return c
}
/** The colours things have, to choose from. */
export function own(m, {k = 10}) {
  const q = m.read({k, top: m.indoors ? 1.7 : undefined}), c = document.createElement('canvas'); c.width = q.w; c.height = q.h
  const d = c.getContext('2d'), im = d.createImageData(q.w, q.h)
  for (let i = 0; i < q.w * q.h; i++) { if (q.what[i * 4] < 0) { im.data.set([255, 0, 255, 255], i * 4); continue } for (let j = 0; j < 3; j++) im.data[i * 4 + j] = 255 * Math.pow(Math.max(0, Math.min(1, q.colour[i * 4 + j])), 1 / 2.2); im.data[i * 4 + 3] = 255 }
  d.putImageData(im, 0, 0)
  return c
}

// ---- The map itself: one tone a cell, on the same coarse grid as the letters of the interface. ----
import {tones, looks} from '../../src/ui/mapInk.ts'
import {roomSurvey} from '../../src/ui/cartographyFloors.ts'
const LAND = 1, ROAD = 2, WALK = 3, GREEN = 4, WATER = 5, SAND = 6, RAIL = 7, MARK = 8, TREE = 9, HEDGE = 10, ROOF = 11, THING = 12, DECK = 13
const inside = (cut, x, z) => { let c = false; for (let i = 0, j = cut.length - 1; i < cut.length; j = i++) { const a = cut[i], b = cut[j]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c }
/** How far a point lies outside of the cut, in metres. */
const beyond = (cut, x, z) => { if (inside(cut, x, z)) return 0; let d = 1e9; for (let i = 0, j = cut.length - 1; i < cut.length; j = i++) { const a = cut[j], b = cut[i], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l)); d = Math.min(d, Math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1]))) } return d }
/** What lies round a town, where nothing is built. */
const nothing = {hakkei: [30, 90, -100, -46]}
const round = {
  hakkei: (x, z) => x < -128 ? GREEN : z < 44 && x > -28 || x > 70 ? WATER : LAND,
  enoshima: (x, z) => z > -18 ? LAND : WATER,
  ochano: (x, z) => z > -55.4 && z < -31.9 ? WATER : z > -63.9 && z <= -55.4 ? GREEN : LAND,
}
/** What every cell of the town is, on the grid of the map. */
export function sort(m, {k = 4, s = Math.max(2, Math.ceil(11 / k)), pad: [px, py] = [40, 40]} = {}) {
  const [l, r, n, b] = m.box, area = [Math.floor(l - px), Math.ceil(r + px), Math.floor(n - py), Math.ceil(b + py)], W = Math.ceil((area[1] - area[0]) * k), H = Math.ceil((area[3] - area[2]) * k)
  // How high the ground lies, metre by metre.
  const gw = area[1] - area[0] + 1, gh = area[3] - area[2] + 1, low = new Float32Array(gw * gh); for (let z = 0; z < gh; z++) for (let x = 0; x < gw; x++) low[z * gw + x] = m.land.height(area[0] + x, area[2] + z) ?? NaN
  const p = m.plan(m.d, '街面', 2, 'day', 0, [160, 160]), pd = p.pix.getContext('2d').getImageData(0, 0, p.w, p.h).data, tone = {'757ba5': LAND, '9ba1c6': WALK, '5f658f': LAND, '535981': LAND, '6f938f': GREEN, '6f9fc4': WATER, 'a9a3b4': SAND, 'cfd2e8': LAND}, hex = v => v.toString(16).padStart(2, '0')
  const planned = (x, z) => { const i = (Math.floor((z - p.y) * 2) * p.w + Math.floor((x - p.x) * 2)) * 4; return pd[i + 3] ? tone[hex(pd[i]) + hex(pd[i + 1]) + hex(pd[i + 2])] ?? LAND : 0 }
  const N = m.marks, ways = new Set(['pavement', 'paver', 'brick', 'tile', 'floor', 'mosaic', 'wood', 'sandstone', 'ceramic', 'cloth']), of = new Uint8Array(W * H), far = new Uint8Array(W * H), hi = new Float32Array(W * H), nx = new Float32Array(W * H), nz = new Float32Array(W * H), hue = new Float32Array(W * H * 3), rail = new Uint8Array(W * H), votes = new Float32Array(16)
  // Only the town itself is looked at, a stretch at a time, or the pictures would not fit into the memory.
  const x0 = Math.max(0, Math.floor((l - 10 - area[0]) * k)), x1 = Math.min(W, Math.ceil((r + 10 - area[0]) * k)), high = Math.max(16, Math.floor(3e6 / s / s / (x1 - x0))); let q, from = -1
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    votes.fill(0); const at = y * W + x, X = area[0] + (x + .5) / k, Z = area[2] + (y + .5) / k, g = low[Math.floor(Z - area[2]) * gw + Math.floor(X - area[0])], off = beyond(m.cut, X, Z), out = off > 0 ? (round[m.d.name] ?? (() => LAND))(X, Z) : 0, plan = off > 9 ? out : planned(X, Z) || out; let iron = 0
    far[at] = Math.min(255, off)
    const v = nothing[m.d.name]; if (off > 9 || v && X > v[0] && X < v[1] && Z > v[2] && Z < v[3]) { of[at] = off > 9 ? out : WATER; continue }
    const here = []
    if (from < 0 || y >= from + high) { from = y; q = m.read({k: k * s, area: [area[0] + x0 / k, area[0] + x1 / k, area[2] + y / k, area[2] + (y + high) / k]}) }
    for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) {
      const i = (((y - from) * s + v) * q.w + (x - x0) * s + u) * 4, name = N[Math.abs(q.what[i])], up = q.what[i + 3], h = up - (Number.isNaN(g) ? 0 : g); let c
      if (name === 'plain' && Math.min(q.colour[i], q.colour[i + 1], q.colour[i + 2]) > .3 && q.colour[i] < .8) iron++
      if (!name) c = plan || LAND
      else if (name === 'road' && q.colour[i + 1] < .108) c = RAIL
      else if (name === 'water') c = WATER
      else if (name === 'leaves') c = h > 1.7 || Number.isNaN(g) ? TREE : HEDGE
      else if (name === 'grass') c = GREEN
      else if (name === 'sand') c = SAND
      else if (h > 2.2 && !(Number.isNaN(g) && name === 'road')) c = ROOF
      else if (h > .45 && !Number.isNaN(g)) c = THING
      else if (name === 'road') c = q.colour[i] > .5 ? MARK : ROAD
      else if (name === 'steel') c = THING
      else if (ways.has(name)) c = WALK
      else c = plan === LAND || !plan ? LAND : plan === WATER || plan === GREEN && name === 'concrete' ? WALK : name === 'plain' && q.colour[i] > .55 && q.colour[i + 2] > .4 ? MARK : plan === WALK ? WALK : plan
      votes[c]++; here.push([c, i])
    }
    let best = LAND, most = 0; for (let c = 1; c < 16; c++) if (votes[c] > most) { most = votes[c]; best = c }
    of[at] = best; rail[at] = iron
    let c = 0; for (const [t, i] of here) if (t === best) { c++; hi[at] += q.what[i + 3]; nx[at] += q.what[i + 1]; nz[at] += q.what[i + 2]; for (let j = 0; j < 3; j++) hue[at * 3 + j] += q.colour[i + j] }
    if (c) { hi[at] /= c; nx[at] /= c; nz[at] /= c; for (let j = 0; j < 3; j++) hue[at * 3 + j] /= c }
  }
  return {W, H, k, x: area[0], y: area[2], of, hi, nx, nz, hue, rail, far}
}
/** Connected pieces of what `is` calls one thing: for every cell its number, and for every piece its cells. */
function pieces(W, H, is, same = () => true) {
  const id = new Int32Array(W * H).fill(-1), out = []
  for (let i = 0; i < W * H; i++) {
    if (id[i] >= 0 || !is(i)) continue
    const own = [i]; id[i] = out.length
    for (let a = 0; a < own.length; a++) { const c = own[a], x = c % W, y = c / W | 0; for (const n of [x ? c - 1 : -1, x < W - 1 ? c + 1 : -1, y ? c - W : -1, y < H - 1 ? c + W : -1]) if (n >= 0 && id[n] < 0 && is(n) && same(c, n)) { id[n] = out.length; own.push(n) } }
    out.push(own)
  }
  return {id, out}
}
const extent = (own, W) => { let l = 1e9, r = 0, t = 1e9, b = 0; for (const c of own) { const x = c % W, y = c / W | 0; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y } return [l, r, t, b] }
/** Rails and sleepers, on the grid of the map. */
function lay(g) {
  const {W, H, k, of, hi} = g, bed = Math.ceil(.75 * k), cell = (tall, a, v) => tall ? a * W + v : v * W + a, rows = g.lines.map(({tall, at}) => { const m = new Map(); for (const [a, v] of at) m.set(Math.floor((a - (tall ? g.y : g.x)) * k), Math.floor((v - (tall ? g.x : g.y)) * k)); return {tall, at: m} })
  g.track = new Uint8Array(W * H)
  for (const {tall, at} of rows) for (const [a, v] of at) for (let e = v - bed; e <= v + bed; e++) { const c = cell(tall, a, e); if (a >= 0 && e >= 0 && e < (tall ? W : H) && of[c] !== TREE && of[c] !== DECK && Math.abs(hi[c] - hi[cell(tall, a, v)]) < 1.6) of[c] = RAIL }
  for (const tall of [false, true]) {
    const mine = rows.filter(q => q.tall === tall), step = Math.max(2, Math.round(.75 * k))
    for (let a = 0; a < (tall ? H : W); a++) {
      const v = mine.flatMap(q => q.at.has(a) ? [q.at.get(a)] : []).sort((x, y) => x - y)
      if (k >= 3 && a % step === 0) for (let i = 1; i < v.length; i++) if (v[i] - v[i - 1] > .7 * k && v[i] - v[i - 1] < 2 * k) { for (let e = v[i - 1] - 1; e <= v[i] + 1; e++) if (of[cell(tall, a, e)] === RAIL) g.track[cell(tall, a, e)] = 1; i++ }
      for (const e of v) if (of[cell(tall, a, e)] === RAIL) g.track[cell(tall, a, e)] = 2
    }
  }
}
export function tidy(g) {
  const {W, H, k, of, hi, rail} = g, near = [-1, 1, -W, W]
  // Rails are the long thin pieces of iron. Along each of them one cell is iron, whatever the raster made of it.
  const lines = [], cell = (tall, a, v) => tall ? a * W + v : v * W + a
  for (const own of pieces(W, H, i => rail[i] > 0).out) {
    const [l, r, t, b] = extent(own, W), tall = b - t > r - l, long = Math.max(r - l, b - t) + 1
    if (long < 3 * k || own.length > long * 3.6) continue
    const at = new Map(); for (const c of own) { const a = tall ? c / W | 0 : c % W, v = tall ? c % W : c / W | 0, e = at.get(a) ?? [0, 0]; e[0] += v; e[1]++; at.set(a, e) }
    const run = new Map([...at].map(([a, [v, n]]) => [a, Math.round(v / n)]))
    // Rails lie in ballast. Kerbs and fences do not.
    let stone = 0; for (const [a, v] of run) for (let e = 1; e <= Math.max(2, .5 * k); e++) if (of[cell(tall, a, v - e)] === RAIL || of[cell(tall, a, v + e)] === RAIL) { stone++; break }
    if (stone > run.size * .4) lines.push({tall, at: run})
  }
  // They come in pairs. Lines painted on a road do not.
  for (let i = lines.length; i--;) { const {tall, at} = lines[i]; let two = 0; for (const [a, v] of at) if (lines.some((q, j) => j !== i && q.tall === tall && q.at.has(a) && Math.abs(q.at.get(a) - v) >= Math.max(1, .8 * k) && Math.abs(q.at.get(a) - v) <= 1.8 * k + .5)) two++; lines[i].two = two > at.size * .4 }
  lines.splice(0, lines.length, ...lines.filter(q => q.two))
  // From here on they are lines in metres of the town.
  g.lines = lines.map(({tall, at}) => ({tall, at: [...at].sort((a, b) => a[0] - b[0]).map(([a, v]) => [(tall ? g.y : g.x) + (a + .5) / k, (tall ? g.x : g.y) + (v + .5) / k])}))
  lay(g)
  // Dark ground without a rail near it is a street like any other.
  { const reach = Math.ceil(8 * k), way = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) if (g.track[i] === 2) for (const d of near) for (let e = 0, c = i; e < reach && of[c] === RAIL && Math.abs(hi[c] - hi[i]) < 1.6; e++, c += d) way[c] = 1; for (let i = 0; i < W * H; i++) if (of[i] === RAIL && !way[i]) of[i] = ROAD }
  // The line over the water: long, narrow, and high up.
  { const long = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W;) { let e = x; while (e < W && of[y * W + e] === ROOF) e++; if (e - x > 45 * k) long.fill(1, y * W + x, y * W + e); x = Math.max(x + 1, e) } for (let x = 0; x < W; x++) for (let y = 0; y < H;) { let e = y; while (e < H && of[e * W + x] === ROOF) e++; if (e > y && e - y < 6 * k) for (let v = y; v < e; v++) if (long[v * W + x]) of[v * W + x] = DECK; y = Math.max(y + 1, e) } }
  // Small things stand on whatever lies round them. So do scraps of ground.
  const melt = own => { const n = new Float32Array(16), mine = new Set(own); for (const c of own) for (const d of near) { const v = of[c + d]; if (v && !mine.has(c + d) && v !== THING && v !== ROOF && v !== TREE && v !== HEDGE) n[v]++ } let best = 0, most = 0; for (let c = 1; c < 16; c++) if (n[c] > most) { most = n[c]; best = c } if (best) for (const c of own) of[c] = best; return best }
  for (let pass = 0; pass < 2; pass++) for (const own of pieces(W, H, i => of[i] === THING).out) if (!melt(own)) for (const c of own) of[c] = LAND
  // Whatever is not wide enough to be a house is a wall, a sign or a wire.
  { const solid = i => of[i] === ROOF, keep = new Uint8Array(W * H), e = Math.max(1, Math.round(.7 * k)); for (let y = e; y < H - e; y++) for (let x = e; x < W - e; x++) { let all = true; for (let v = -e; v <= e && all; v += e) for (let u = -e; u <= e; u += e) if (!solid((y + v) * W + x + u)) { all = false; break } if (all) for (let v = -e; v <= e; v++) for (let u = -e; u <= e; u++) keep[(y + v) * W + x + u] = 1 } for (let i = 0; i < W * H; i++) if (solid(i) && !keep[i]) of[i] = THING; for (const own of pieces(W, H, i => of[i] === THING).out) if (!melt(own)) for (const c of own) of[c] = ROOF }
  // What stands mostly outside of the town belongs to the view, not to the map.
  for (const kind of [ROOF, TREE, HEDGE]) for (const own of pieces(W, H, i => of[i] === kind).out) { let n = 0; for (const c of own) if (g.far[c] > 0) n++; if (n > own.length / 2) melt(own) }
  for (const own of pieces(W, H, i => of[i] === ROOF).out) {
    const [l, r, t, b] = extent(own, W), w = r - l + 1, h = b - t + 1
    // Buses are not houses.
    const rim = own.flatMap(c => near.map(d => of[c + d]).filter(t => t !== ROOF)), bus = Math.min(w, h) < 3.6 * k && Math.max(w, h) > 5 * k && rim.filter(t => t === ROAD || t === MARK || t === THING).length > rim.length * .7
    if (own.length < 6 * k * k || bus) melt(own); else if (Math.max(w, h) > 60 * k && Math.min(w, h) < 9 * k) for (const c of own) of[c] = DECK
  }
  for (const kind of [MARK, ROAD, WALK, GREEN, SAND, LAND, HEDGE, TREE, WATER, RAIL]) for (const own of pieces(W, H, i => of[i] === kind).out) if (own.length < (kind === MARK ? .8 : kind === TREE || kind === HEDGE ? 1.2 : 5) * k * k) melt(own)
  return g
}
/** Streets and rails run on, out of the picture, and between them stand the houses of a city one cannot walk to. */
function outskirts(m, g) {
  const {W, H, k, of, far} = g, cut = m.cut
  cut.forEach((a, i) => {
    const b = cut[(i + 1) % cut.length], flat = a[1] === b[1], len = Math.abs(flat ? b[0] - a[0] : b[1] - a[1]), dir = Math.sign(flat ? b[0] - a[0] : b[1] - a[1]); if (a[0] !== b[0] && !flat) return
    const run = []
    for (let q = .5; q < len * k; q++) {
      const X = flat ? a[0] + dir * q / k : a[0], Z = flat ? a[1] : a[1] + dir * q / k, e = 1.2, way = flat ? [0, inside(cut, X, Z + e) ? -1 : 1] : [inside(cut, X + e, Z) ? -1 : 1, 0]
      // Some streets end a little before the edge.
      let x, y, kind; const see = e => { x = Math.floor((X - way[0] * e - g.x) * k); y = Math.floor((Z - way[1] * e - g.y) * k); return kind = of[y * W + x] }; if (![3, 5, 7].some(e => see(e) === RAIL)) for (const e of [1.5, 3, 5, 7]) { if ([ROAD, DECK].includes(see(e)) || ![LAND, GREEN, WALK].includes(kind)) break }
      const iron = g.track[y * W + x]
      const e0 = run[run.length - 1]
      if (![ROAD, RAIL, DECK].includes(kind)) { run.push(undefined); continue }
      if (e0?.kind === kind) e0.all.push([x, y, iron]); else run.push({kind, way, all: [[x, y, iron]]})
    }
    for (const {kind, way, all} of run.filter(q => q && q.all.length > (q.kind === ROAD ? 2.4 : 1.4) * k && q.all.length < (q.kind === ROAD ? 16 : 40) * k)) for (let [x, y, iron] of all) {
      for (let n = 0; ; n++) { x += way[0]; y += way[1]; if (x < 0 || y < 0 || x >= W || y >= H) break; const c = y * W + x; if (n > 8.6 * k && !far[c] || kind === ROAD && all.length < 8 * k && (of[c] === WATER || of[c] === RAIL)) break; if (of[c] === ROOF || of[c] === TREE) continue; of[c] = kind; if (iron === 2) g.track[c] = 2; else if (kind === RAIL) g.track[c] = 0 }
    }
  })
  // Sleepers of the rails that run on.
  if (k >= 3) for (let i = 0; i < W * H; i++) if (far[i] > 2 && of[i] === RAIL && !g.track[i]) { const x = i % W, y = i / W | 0, step = Math.max(2, Math.round(.75 * k)); let a = 0, b = 0, c = 0, d = 0; for (let e = 1; e < 1.5 * k; e++) { a ||= g.track[i - e * W] === 2 ? e : 0; b ||= g.track[i + e * W] === 2 ? e : 0; c ||= g.track[i - e] === 2 ? e : 0; d ||= g.track[i + e] === 2 ? e : 0 } if (a && b && a + b < 1.8 * k && x % step === 0 || c && d && c + d < 1.8 * k && y % step === 0) g.track[i] = 1 }
}
const hash = (x, y) => { let h = x * 374761393 + y * 668265263 | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
/** So much round a town, in metres, that the picture fills a wide screen and goes on where one may push it. */
const margin = ([l, r, n, b], k) => [Math.max(360 / k, (1400 / k - r + l) / 2), Math.max(220 / k, (800 / k - b + n) / 2)]
/** The town, looked at once and as closely as any map will show it. */
const fine = 8
export function master(m, own = []) {
  const g = tidy(sort(m, {k: fine, s: 2, pad: [12, 12]})), {W, H, k, of, hi, hue} = g
  // Houses, one by one. Those one can go into have a roof of their own colour.
  const roofs = pieces(W, H, i => of[i] === ROOF, (a, b) => Math.abs(hi[a] - hi[b]) < 1.1), homes = pieces(W, H, i => of[i] === ROOF)
  g.family = roofs.out.map(own => { let r = 0, gr = 0, b = 0; for (const c of own) { r += hue[c * 3]; gr += hue[c * 3 + 1]; b += hue[c * 3 + 2] } const hi = Math.max(r, gr, b), sat = (hi - Math.min(r, gr, b)) / (hi || 1); return sat < .22 ? 0 : b >= r ? 1 : 2 }); g.id = roofs.id
  for (const {areas, doors} of own) {
    const found = new Set()
    for (const [l, r, n, b] of areas) { const over = new Map(); let all = 0; for (let y = Math.floor((n - g.y) * k); y < (b - g.y) * k; y++) for (let x = Math.floor((l - g.x) * k); x < (r - g.x) * k; x++) { all++; const i = homes.id[y * W + x]; if (i >= 0) over.set(i, (over.get(i) ?? 0) + 1) } for (const [i, c] of over) if (c > all * .3) found.add(i) }
    if (!found.size) for (const [X, Z] of doors) {
      let best = -1, d = 7 * k; const x = (X - g.x) * k, y = (Z - g.y) * k
      for (let v = Math.floor(y - d); v <= y + d; v++) for (let u = Math.floor(x - d); u <= x + d; u++) { const i = v * W + u, e = Math.hypot(u + .5 - x, v + .5 - y); if (e < d && homes.id[i] >= 0) { d = e; best = homes.id[i] } }
      if (best >= 0) found.add(best)
    }
    for (const i of found) if (homes.out[i].length < 2600 * k * k) for (const c of homes.out[i]) g.family[roofs.id[c]] = 3
  }
  return g
}
/** The same town with so many cells to a metre, and enough round it. */
function scaled(m, a, k) {
  const [l, r, n, b] = m.box, [px, py] = margin(m.box, k), x0 = Math.floor(l - px), z0 = Math.floor(n - py), W = Math.ceil((Math.ceil(r + px) - x0) * k), H = Math.ceil((Math.ceil(b + py) - z0) * k), N = W * H
  const g = {W, H, k, x: x0, y: z0, of: new Uint8Array(N), far: new Uint8Array(N), hi: new Float32Array(N), nx: new Float32Array(N), nz: new Float32Array(N), id: new Int32Array(N).fill(-1), family: a.family, lines: a.lines}, votes = new Float32Array(16), f = a.k / k
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, X = x0 + (x + .5) / k, Z = z0 + (y + .5) / k, u = (X - a.x) * a.k, v = (Z - a.y) * a.k
    if (u < 0 || v < 0 || u >= a.W || v >= a.H) { g.of[i] = (round[m.d.name] ?? (() => LAND))(X, Z); g.far[i] = Math.min(255, beyond(m.cut, X, Z)); continue }
    const u0 = Math.max(0, Math.round(u - f / 2)), u1 = Math.max(u0 + 1, Math.min(a.W, Math.round(u + f / 2))), v0 = Math.max(0, Math.round(v - f / 2)), v1 = Math.max(v0 + 1, Math.min(a.H, Math.round(v + f / 2))), mid = Math.floor(v) * a.W + Math.floor(u)
    votes.fill(0); for (let q = v0; q < v1; q++) for (let p = u0; p < u1; p++) votes[a.of[q * a.W + p]]++
    votes[a.of[mid]] += .5
    let best = LAND, most = 0, c = 0; for (let t = 1; t < 16; t++) if (votes[t] > most) { most = votes[t]; best = t }
    const ids = new Map()
    for (let q = v0; q < v1; q++) for (let p = u0; p < u1; p++) { const e = q * a.W + p; if (a.of[e] === best) { c++; g.hi[i] += a.hi[e]; g.nx[i] += a.nx[e]; g.nz[i] += a.nz[e]; if (best === ROOF) ids.set(a.id[e], (ids.get(a.id[e]) ?? 0) + 1) } }
    g.of[i] = best; g.far[i] = a.far[mid]; if (c) { g.hi[i] /= c; g.nx[i] /= c; g.nz[i] /= c }
    if (ids.size) g.id[i] = [...ids].reduce((p, q) => q[1] > p[1] ? q : p)[0]
  }
  lay(g)
  return g
}
/** Every cell as the number of a tone. */
export function ink(m, a, k) {
  const g = scaled(m, a, k); outskirts(m, g)
  const {W, H, of, hi, nx, nz, id, family, far} = g, T = tones, out = new Uint8Array(W * H), near = [-1, 1, -W, W]
  const plain = [0, T.land, T.road, T.walk, T.green, T.water, T.sand, T.bed, T.mark, T.tree + 1, T.hedge, T.roof, T.land, T.deck]
  const shade = new Uint8Array(W * H), deep = Math.max(1, Math.round(k / 4))
  for (let i = W * deep + deep; i < W * H; i++) if (of[i] !== ROOF && of[i] !== TREE) for (let d = 1; d <= deep; d++) { const u = of[i - d * W], w = of[i - d * W - d]; if (u === ROOF || w === ROOF || u === DECK && of[i] !== DECK || u === TREE && of[i] !== HEDGE) shade[i] = 1 }
  const step = [34 * 4 / k | 0, 13]
  for (let i = 0; i < W * H; i++) {
    const x = i % W, y = i / W | 0, t = of[i]
    let v = plain[t]
    if (t === ROOF) {
      const f = T.roof + family[id[i]] * 4, wall = near.some(d => of[i + d] !== ROOF || id[i + d] !== id[i] && hi[i + d] < hi[i]), lip = !wall && near.some(d => hi[i] - hi[i + d] > .16 && Math.abs(nx[i]) + Math.abs(nz[i]) < .1), e = nx[i] + nz[i] * 1.2
      v = wall ? T.line : lip ? f + 3 : e < -.12 ? f : e > .12 ? f + 2 : f + 1
    } else if (t === TREE) {
      const f = nx[i] + nz[i]; v = of[i + W] !== TREE || of[i + 1] !== TREE && of[i + W * 2] !== TREE ? T.tree + 3 : f < -.5 ? T.tree : f > .62 ? T.tree + 2 : T.tree + 1
    } else if (t === HEDGE) v = of[i + W] !== HEDGE ? T.hedge + 1 : v
    else if (t === DECK) v = near.some(d => of[i + d] && of[i + d] !== DECK) ? T.line : near.some(d => of[i + d * 2] && of[i + d * 2] !== DECK) ? T.deck : T.deck + 1
    else if (t === WATER) {
      let shore = false; for (const d of [1, 2]) for (const e of [-d, d, -d * W, d * W]) if (of[i + e] && of[i + e] !== WATER && of[i + e] !== DECK) shore = true
      const gx = Math.floor(x / 26), gy = Math.floor(y / 13), sh = Math.floor(hash(gx, gy) * 14), wx = x - gx * 26 - sh, wy = y - gy * 13 - Math.floor(hash(gy, gx) * 7), on = hash(gx + 7, gy) < .26 && (wy === 2 && (wx > 1 && wx < 5 || wx > 7 && wx < 11) || wy === 1 && (wx === 1 || wx === 5 || wx === 6 || wx === 7 || wx === 11))
      v = shade[i] ? T.water + 3 : shore ? T.water + 1 : on ? T.water + 2 : v
    } else if (shade[i]) v = t === MARK ? T.road + 1 : v + 1
    if (t === RAIL && g.track[i]) v = g.track[i] === 2 ? T.rail : T.sleeper
    out[i] = v
  }
  // The city goes on, but only as a trace, and it is gone before the picture ends: blocks of three by two houses with streets between them.
  {
    const wide = Math.max(1, Math.round(1.6 * k)), roomy = new Uint8Array(W * H).fill(1), outer = new Uint8Array(W * H)
    for (let i = 0; i < W * H; i++) if (of[i] !== LAND) { const x = i % W, y = i / W | 0; if (near.some(d => of[i + d] === LAND)) for (let v = Math.max(0, y - wide); v <= Math.min(H - 1, y + wide); v++) roomy.fill(0, v * W + Math.max(0, x - wide), v * W + Math.min(W, x + wide + 1)); roomy[i] = 0 }
    for (const own of pieces(W, H, i => roomy[i] === 1).out) if (own.some(c => far[c] > 12)) for (const c of own) outer[c] = 1
    const open = c => outer[c] === 1, across = 48, down = 30, lane = 4.4, pale = c => far[c] < 22 ? 0 : far[c] < 46 ? 3 : far[c] < 70 ? 6 : -1, tint = (c, t) => { const p = pale(c); if (p >= 0) out[c] = T.ghost + t + p }
    for (let j = -1; j <= H / k / down; j++) for (let i = -1; i <= W / k / across; i++) {
      const X = i * across + (hash(j, 3) * 16 - 8) * (j & 1), Z = j * down
      for (let y = Math.round((Z - lane / 2) * k); y < (Z + lane / 2) * k; y++) for (let x = Math.round((X - across / 2) * k); x < (X + across * .5) * k; x++) if (x >= 0 && y >= 0 && x < W && y < H && open(y * W + x)) tint(y * W + x, 2)
      for (let y = Math.round((Z + lane / 2) * k); y < (Z + down - lane / 2) * k; y++) for (let x = Math.round((X - lane / 2) * k); x < (X + lane / 2) * k; x++) if (x >= 0 && y >= 0 && x < W && y < H && open(y * W + x)) tint(y * W + x, 2)
      for (let b = 0; b < 2; b++) for (let a = 0; a < 3; a++) {
        const r = hash(i * 3 + a, j * 2 + b), q = hash(j * 2 + b + 40, i * 3 + a), w = 10.4 + r * 2.6, h = 8.6 + q * 2.6, l = Math.round((X + lane / 2 + 1 + a * 14.3 + (13 - w) * q) * k), t = Math.round((Z + lane / 2 + .8 + b * 12.4 + (11.6 - h) * r) * k), e = l + Math.round(w * k), f = t + Math.round(h * k), mid = Math.min(H - 1, Math.max(0, (t + f) >> 1)) * W + Math.min(W - 1, Math.max(0, (l + e) >> 1))
        if (r < .1 || pale(mid) < 0) continue
        let whole = true; for (let y = Math.max(0, t - k | 0); y <= Math.min(H - 1, f + k) && whole; y++) for (let x = Math.max(0, l - k | 0); x <= Math.min(W - 1, e + k); x++) if (!open(y * W + x)) { whole = false; break }
        if (whole) for (let y = Math.max(0, t); y < Math.min(H, f); y++) for (let x = Math.max(0, l); x < Math.min(W, e); x++) out[y * W + x] = T.ghost + pale(mid) + (k > 2 && (r < .55 ? x - l >= (e - l) / 2 : y - t >= (f - t) / 2) ? 1 : 0)
      }
    }
  }
  // Keep the closed ends of Koenji's service roads legible even where
  // a folding gate or a guard rail is thinner than a single map cell.
  if (m.land && m.d.name === 'koenji') {
    const paintRun = ([x, z], [u, v], colour) => {
      const n = Math.ceil(Math.hypot(u - x, v - z) * k)
      for (let i = 0; i <= n; i++) {
        const a = Math.floor((x - g.x + (u - x) * i / n) * k), b = Math.floor((z - g.y + (v - z) * i / n) * k)
        const j = b * W + a
        if (a >= 0 && a < W && b >= 0 && b < H && !far[j] && of[j] !== TREE && of[j] !== ROOF) out[j] = colour
      }
    }
    for (const {style, a, b} of m.d.town.walls) {
      if (style === 'gate' || style === 'barrier') paintRun(a, b, T.line)
      if (style === 'rail' && k >= 1.5) paintRun(a, b, T.rail)
    }
    for (const {kind, area: [x, u, z, v]} of m.d.town.paving) if (kind === 'works') paintRun([u - 2.61, z], [u - 2.61, v], T.line)
  }
  return {W, H, k, x: g.x, y: g.y, out}
}
export function paint({W, H, out}, look = 'day', big = 1) {
  const p = document.createElement('canvas'); p.width = W; p.height = H; const d = p.getContext('2d'), im = d.createImageData(W, H), px = new Uint32Array(im.data.buffer), c = looks[look].map(h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0 })
  for (let i = 0; i < out.length; i++) px[i] = c[out[i]]
  d.putImageData(im, 0, 0)
  if (big === 1) return p
  const e = document.createElement('canvas'); e.width = W * big; e.height = H * big; const f = e.getContext('2d'); f.imageSmoothingEnabled = false; f.drawImage(p, 0, 0, e.width, e.height)
  return e
}
/** The houses one can go into: the rooms they have, as rectangles of the district, and their doors to the street. */
export const homesOf = async d => {
  const [{leaf, street, global}, {houses}] = await Promise.all([import('../../src/ui/cartography.ts'), import('../../src/ui/charts.ts')]), out = new Set(leaf(d, street))
  return houses.filter(h => h.town === d.name).map(h => {
    const rooms = h.floors.flatMap(f => leaf(d, f))
    return {areas: rooms.map(id => { const [l, r, n, s] = roomSurvey[id].b, p = [[l, n], [r, n], [r, s], [l, s]].map(q => global(id, q)); return [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))] }), doors: d.joins.filter(j => out.has(j.from) && rooms.includes(j.to) || out.has(j.to) && rooms.includes(j.from)).map(j => [j.x, j.z])}
  })
}
let last
export async function draw(m, o) { if (last?.name !== m.d.name) last = {name: m.d.name, g: master(m, await homesOf(m.d))}; return paint(ink(m, last.g, o.k), o.look, o.big) }
/** What a line across the town passes, for finding out what things are made of. */
export function across(m, {from: a, to: b, n = 240}) {
  const q = m.read({k: 24, area: [Math.min(a[0], b[0]) - 1, Math.max(a[0], b[0]) + 1, Math.min(a[1], b[1]) - 1, Math.max(a[1], b[1]) + 1]}), out = []; let was = ''
  for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, c = (Math.floor((z - q.y) * 24) * q.w + Math.floor((x - q.x) * 24)) * 4, s = q.marks[q.what[c] | 0] + '@' + q.what[c + 3].toFixed(1) + '#' + [0, 1, 2].map(j => Math.round(255 * Math.pow(Math.max(0, q.colour[c + j]), 1 / 2.2)).toString(16)).join(''); if (s !== was) out.push((a[0] === b[0] ? z : x).toFixed(2) + ':' + s); was = s }
  console.log(out.join(' ').slice(0, 1500)); const c = document.createElement('canvas'); c.width = c.height = 1; return c
}

// ---- Rooms: the real things in them from straight above, in lighter colours, and walls round them. ----
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const gamma = v => Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2)
/** The colours of rooms: what lies in them keeps its hue, but is as light and clear as the towns are drawn. Hue in degrees, then a light, a middle and a deep tone of it. */
const paints = [[8, '#ffb3a6', '#f28b82', '#dd7c80'], [30, '#ffd9b0', '#f0b884', '#c98d66'], [48, '#ffeeb0', '#f7d673', '#d6a955'], [95, '#d3edb0', '#a5d884', '#6fb072'], [160, '#c0eedd', '#8bd6c0', '#56a69c'], [215, '#c3e2fb', '#8fc3ee', '#74a8dc'], [258, '#d8d2f6', '#b2a8e4', '#988dd0'], [325, '#ffcfe3', '#fb9dc4', '#cf6f9e']].map(([h, ...c]) => [h, ...c.map(rgb)])
const greys = ['#fffdf6', '#efeaf2', '#d2cde2', '#a9a5c6', '#7f7da6'].map(rgb), woods = ['#fbe7cb', '#f1d0a8', '#ddb189', '#bd8d6e'].map(rgb)
/** The tone of that palette that comes nearest to a colour of the scene. Large surfaces that lie on the floor stay pale. */
function fresh(r, g, b, flat = false) {
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, sat = hi ? d / hi : 0, l = r * .3 + g * .55 + b * .15
  if (sat < .16 || hi < .13) { const n = l > .72 ? 0 : l > .5 ? 1 : l > .3 ? 2 : l > .15 ? 3 : 4; return greys[flat ? Math.min(2, n) : n] }
  let h = (hi === r ? (g - b) / d % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; if (h < 0) h += 360
  // Wood is most of what there is indoors.
  if (h > 12 && h < 46 && sat < .72) { const n = l > .62 ? 0 : l > .42 ? 1 : l > .22 ? 2 : 3; return woods[flat ? Math.min(2, n) : n] }
  const far = q => { const e = Math.abs(q[0] - h) % 360; return Math.min(e, 360 - e) }, p = paints.reduce((a, q) => far(q) < far(a) ? q : a), n = l > .55 || sat < .3 && l > .4 ? 1 : l > .24 ? 2 : 3
  return p[flat ? Math.min(2, n) : n]
}
export async function floor(m, {asIs = false, k = 16, s = Math.max(2, Math.round(64 / k)), top = 1.9, wall = .22, pad = 2, doors = [], big = 1} = {}) {
  const [l, r, n, b] = m.box, area = [Math.floor(l - pad), Math.ceil(r + pad), Math.floor(n - pad), Math.ceil(b + pad)], q = m.read({k: k * s, area, top}), W = Math.floor(q.w / s), H = Math.floor(q.h / s), N = q.marks
  const px = new Uint8ClampedArray(W * H * 4), hi = new Float32Array(W * H), solid = new Uint8Array(W * H), cutOpen = new Uint8Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    // The largest group of samples that look alike speaks for the cell.
    const groups = new Map(); let none = 0
    for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) {
      const i = ((y * s + v) * q.w + x * s + u) * 4, id = q.what[i]
      if (!id) { none++; continue }
      const c = [0, 1, 2].map(j => gamma(q.colour[i + j])), key = (id < 0 ? 1e6 : 0) + (Math.round(c[0] * 9) * 100 + Math.round(c[1] * 9) * 10 + Math.round(c[2] * 9)), e = groups.get(key) ?? groups.set(key, [0, 0, 0, 0, 0, id]).get(key)
      e[0]++; e[1] += c[0]; e[2] += c[1]; e[3] += c[2]; e[4] += q.what[i + 3]
    }
    const at = y * W + x; let best; for (const e of groups.values()) if (!best || e[0] > best[0]) best = e
    if (!best || none > s * s / 2) continue
    hi[at] = best[4] / best[0]; const c = fresh(best[1] / best[0], best[2] / best[0], best[3] / best[0], hi[at] < .12); px.set([c[0], c[1], c[2], 255], at * 4); solid[at] = 1; if (best[5] < 0) cutOpen[at] = 1
  }
  const near = [-1, 1, -W, W]
  // Scraps that are too small to be anything take the colour of what they lie on.
  const like = (a, c) => Math.abs(px[a * 4] - px[c * 4]) + Math.abs(px[a * 4 + 1] - px[c * 4 + 1]) + Math.abs(px[a * 4 + 2] - px[c * 4 + 2]) < 26
  for (const own of pieces(W, H, i => solid[i] === 1, like).out) if (own.length < 3) for (const c of own) for (const d of near) if (solid[c + d] && !own.includes(c + d)) { px.copyWithin(c * 4, (c + d) * 4, (c + d) * 4 + 4); hi[c] = hi[c + d]; cutOpen[c] = cutOpen[c + d]; break }
  const loose = i => solid[i] === 1 && !cutOpen[i], alike = (a, c) => px[a * 4] === px[c * 4] && px[a * 4 + 1] === px[c * 4 + 1] && px[a * 4 + 2] === px[c * 4 + 2]
  if (!asIs) {
  // Folds of curtains and other bumps are the wall they hang on, and posts thinner than a hand's breadth are nothing.
  const thin = Math.max(1, Math.round(.17 * k)), shut = (at, n) => { for (let i = 0, last = -1e9; i < n; i++) { const c = at(i); if (!solid[c] || cutOpen[c]) { if (i - last > 1 && i - last <= thin) for (let e = last + 1; e < i; e++) { cutOpen[at(e)] = 1; solid[at(e)] = 1 } last = i } } }
  for (let y = 0; y < H; y++) shut(i => y * W + i, W)
  for (let x = 0; x < W; x++) shut(i => i * W + x, H)
  for (const own of pieces(W, H, i => cutOpen[i] === 1).out) if (own.length < .06 * k * k) for (const c of own) for (let e = 1, to; e < .4 * k && !to; e++) for (const d of near) if (solid[c + d * e] && !cutOpen[c + d * e]) { to = c + d * e; px.copyWithin(c * 4, to * 4, to * 4 + 4); hi[c] = hi[to]; cutOpen[c] = 0; break }
  // What is only painted or laid down in narrow strips or small patches is part of what it lies on: borders of mats, grooves, lines to follow.
  /** A piece takes the colour and the height of whatever it has the longest border with. */
  const melt = (own, may = () => true) => {
    const mine = new Set(own), n = new Map(); for (const c of own) for (const d of near) { const v = c + d; if (mine.has(v) || !solid[v] || cutOpen[v] || !may(v)) continue; const key = (px[v * 4] << 16 | px[v * 4 + 1] << 8 | px[v * 4 + 2]) * 64 + Math.max(0, Math.min(63, Math.round(hi[v] * 20))), e = n.get(key) ?? n.set(key, [0, v]).get(key); e[0]++ }
    let best; for (const e of n.values()) if (!best || e[0] > best[0]) best = e
    if (best) { const v = best[1]; for (const c of own) { px.copyWithin(c * 4, v * 4, v * 4 + 4); hi[c] = hi[v] } }
  }
  /** Whether a square of so many cells fits into a piece. */
  const holds = (own, n) => { const mine = new Set(own); return own.some(c => { for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) if (!mine.has(c + v * W + u)) return false; return true }) }
  for (let pass = 0; pass < 2; pass++) for (const own of pieces(W, H, loose, (a, c) => alike(a, c) && Math.abs(hi[a] - hi[c]) < .05).out.sort((a, b) => a.length - b.length)) { const [l, r, t, b] = extent(own, W), h = hi[own[0]]; const strip = !holds(own, Math.max(2, Math.round((Math.max(r - l, b - t) > 3 * k ? .95 : .42) * k))); if (strip || own.length < 1.6 * k * k) melt(own, v => Math.abs(hi[v] - h) < (strip ? .06 : .015)) }
  // Small things belong to what they lie on or stand beside: only what is as large as a stool is drawn.
  for (let pass = 0; pass < 3; pass++) for (const own of pieces(W, H, loose, (a, c) => alike(a, c) && Math.abs(hi[a] - hi[c]) < .3).out.sort((a, b) => a.length - b.length)) { const [l, r, t, b] = extent(own, W), pane = hi[own[0]] > 1 && Math.max(r - l, b - t) > 1.5 * k; if (!pane && (own.length < .13 * k * k || !holds(own, Math.max(1, Math.round(.2 * k))))) melt(own) }
  // A hedge or a sofa is one thing, however uneven it is.
  for (const own of pieces(W, H, loose, alike).out) { const c = own[0] * 4, [R, G, B] = [px[c], px[c + 1], px[c + 2]]; if (G > R + 12 && G > B + 12) { const h = own.reduce((q, i) => q + hi[i], 0) / own.length; for (const i of own) hi[i] = h } }
  }
  // Floors and carpets step back behind what stands on them.
  const same = (a, c) => Math.abs(hi[a] - hi[c]) < .05 && px[a * 4] === px[c * 4] && px[a * 4 + 1] === px[c * 4 + 1] && px[a * 4 + 2] === px[c * 4 + 2], cream = [255, 251, 242]
  for (const own of pieces(W, H, i => solid[i] === 1, same).out) if (own.length > 2.6 * k * k) { const c = own[0] * 4, pale = [0, 1, 2].map(j => Math.round(px[c + j] * .54 + cream[j] * .46)); for (const i of own) px.set(pale, i * 4) }
  // Long thin things that were cut open are walls.
  const walls = new Uint8Array(W * H)
  for (const own of pieces(W, H, i => cutOpen[i] === 1).out) { const [l, r, t, b] = extent(own, W), w = r - l + 1, h = b - t + 1; if (Math.max(w, h) > 1.2 * k && own.length < Math.max(w, h) * .5 * k) for (const c of own) walls[c] = 1 }
  // Walls stand round whatever is floor.
  const e = Math.max(2, Math.round(wall * k)), reach = new Uint8Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid[y * W + x]) for (let v = Math.max(0, y - e); v <= Math.min(H - 1, y + e); v++) reach.fill(1, v * W + Math.max(0, x - e), v * W + Math.min(W, x + e + 1))
  const put = (i, h) => { const c = rgb(h); px.set([c[0], c[1], c[2], 255], i * 4) }
  for (let i = 0; i < W * H; i++) if (reach[i] && !solid[i]) walls[i] = 1
  // Where one walks through, the wall is open.
  for (const [X, Z] of doors) {
    const x = Math.floor((X - area[0]) * k), y = Math.floor((Z - area[2]) * k), o = Math.round(.55 * k), t = Math.round(.75 * k)
    let best, far = 1e9; for (let v = -t; v <= t; v++) for (let u = -t; u <= t; u++) { const i = (y + v) * W + x + u; if (solid[i] && !walls[i] && hi[i] < .3 && Math.hypot(u, v) < far) { far = Math.hypot(u, v); best = i } }
    if (best !== undefined) for (let v = -t; v <= t; v++) for (let u = -t; u <= t; u++) { const i = (y + v) * W + x + u; if (walls[i] && Math.hypot(u, v) <= o) { walls[i] = 0; solid[i] = 1; hi[i] = hi[best]; px.copyWithin(i * 4, best * 4, best * 4 + 4) } }
  }
  const src = px.slice(), rim = rgb('#8b7a94'), shade = (i, f) => { for (let j = 0; j < 3; j++) px[i * 4 + j] = src[i * 4 + j] * f + (j === 2 ? 14 : 0) * (1 - f) * 4 }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x
    if (walls[i]) { put(i, near.some(d => !walls[i + d] && !solid[i + d]) ? '#8b7a94' : near.some(d => solid[i + d] && !walls[i + d]) ? '#cbbfd6' : '#fffaf0'); continue }
    if (!solid[i]) continue
    // A soft edge below and beside whatever stands higher.
    const a = Math.max(walls[i - W] ? hi[i] + 1 : solid[i - W] ? hi[i - W] : -9, walls[i - 1] ? hi[i] + 1 : solid[i - 1] ? hi[i - 1] : -9) - hi[i]
    if (a > .1) shade(i, .8)
    // Whatever stands there has a thin line round it, as houses have in a town.
    else if (k >= 10 && near.some(d => solid[i + d] && !walls[i + d] && hi[i] - hi[i + d] > .14 && !alike(i, i + d))) for (let j = 0; j < 3; j++) px[i * 4 + j] = src[i * 4 + j] * .55 + rim[j] * .45
  }
  const p = document.createElement('canvas'); p.width = W; p.height = H; p.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0)
  p.at = {x: area[0], y: area[2], k, w: W, h: H}
  if (big === 1) return p
  const o = document.createElement('canvas'); o.width = W * big; o.height = H * big; const f = o.getContext('2d'); f.imageSmoothingEnabled = false; f.fillStyle = '#d6eebf'; f.fillRect(0, 0, o.width, o.height); f.drawImage(p, 0, 0, o.width, o.height)
  return o
}

// ---- For the script that writes the files. ----
const code = c => c.toDataURL('image/webp', 1)
/** A town at every size, each cell as four times the number of its tone and two, so that nothing on the way can change it. */
export async function townSheets(m, sizes, tiny) {
  const a = master(m, await homesOf(m.d)), all = []
  for (const k of sizes) {
    const q = ink(m, a, k), c = document.createElement('canvas'); c.width = q.W; c.height = q.H; const d = c.getContext('2d'), im = d.createImageData(q.W, q.H)
    for (let i = 0; i < q.out.length; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = q.out[i] * 4 + 2; im.data[i * 4 + 3] = 255 }
    d.putImageData(im, 0, 0); all.push({k, at: [q.x, q.y, q.W, q.H], url: code(c)})
  }
  return {box: m.box, all, small: stamps(m, a, tiny)}
}
/** The town as it stands in the map of the whole country: only itself, a few metres of the streets that leave it, and nothing round it. */
function stamps(m, a, sizes) {
  const [l, r, n, b] = m.box, all = []
  for (const k of sizes) {
    const q = ink(m, a, k), x0 = Math.floor((l - 4 - q.x) * k), y0 = Math.floor((n - 4 - q.y) * k), w = Math.ceil((r - l + 8) * k), h = Math.ceil((b - n + 8) * k), c = document.createElement('canvas'); c.width = w; c.height = h
    const d = c.getContext('2d'), im = d.createImageData(w, h)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = q.x + (x0 + x + .5) / k, Z = q.y + (y0 + y + .5) / k, off = beyond(m.cut, X, Z), t = q.out[(y0 + y) * q.W + x0 + x], i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = off > 3 || t >= tones.ghost && t < tones.road ? 2 : t * 4 + 2; im.data[i + 3] = 255 }
    d.putImageData(im, 0, 0); all.push({k, at: [q.x + x0 / k, q.y + y0 / k, w, h], url: code(c)})
  }
  return all
}
/** A floor at every size at which it fits on a screen, turned the way it is looked at. */
export async function floorSheets(m, sizes, side, doors, asIs = false) {
  const [l, r, n, b] = m.box, all = [], turn = (X, Z) => [[X, Z], [-Z, X], [-X, -Z], [Z, -X]][side]
  for (const k of sizes) {
    const long = Math.max(r - l, b - n) * k, wide = Math.min(r - l, b - n) * k; if (all.length && (long > 1500 || wide > 860)) break
    const p = await floor(m, {k, doors, asIs, top: 1.9}), {x, y} = p.at, w = p.width / k, h = p.height / k, c = document.createElement('canvas'); c.width = side & 1 ? p.height : p.width; c.height = side & 1 ? p.width : p.height
    const d = c.getContext('2d'); d.imageSmoothingEnabled = false; d.translate(c.width / 2, c.height / 2); d.rotate(side * Math.PI / 2); d.drawImage(p, -p.width / 2, -p.height / 2)
    const ends = [turn(x, y), turn(x + w, y + h)]; all.push({k, at: [Math.min(ends[0][0], ends[1][0]), Math.min(ends[0][1], ends[1][1]), c.width, c.height], url: code(c)})
  }
  const e = [turn(l, n), turn(r, b)]
  return {box: [Math.min(e[0][0], e[1][0]), Math.max(e[0][0], e[1][0]), Math.min(e[0][1], e[1][1]), Math.max(e[0][1], e[1][1])], all}
}
