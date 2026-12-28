// The country between the towns, from straight above, drawn like the towns themselves, which stand in it as small as it needs them: hills, rivers, the coast, and the lines the trains take.
import type {Mode} from '../world/types'
import type {P2} from './kit'
import {looks, tones as T} from './mapInk'
import {edition, stamps} from './mapSheets'
import {sheet, type Pix} from './pix'

/** A point of the country, or one in the metres of a town. */
type Spot = readonly [x: number, y: number] | readonly [town: string, X: number, Z: number]
type Line = readonly Spot[]
interface Plan {
  /** The size it was drawn for, and how large the towns are on it, in cells to a metre. */
  size: P2, k: number
  seats: Record<string, P2>
  /** The way of the trains from station to station. */
  rails: Record<string, Line>
  /** Where they go on to towns one cannot visit, and the small line over the water. */
  spurs: readonly Line[], over: Line
  sea: readonly Line[], isles: readonly Line[]
  rivers: readonly {line: Line, from: number, to: number}[]
  /** Hills with woods on them, and built-up land: middle and reach. */
  hills: readonly Line[], city: readonly (readonly [number, number, number, number])[]
  roads: readonly {line: Line, wide: number}[]
  /** Where the coast is sand: west of the first number and south of the second. */
  beach: P2
  /** Where the names go: the middle of their upper edge. */
  words: Record<string, Spot>, seas: Record<string, P2>
}
/** The station of each town, in its metres. Enoshima is turned half round, or its sea would lie to the north. */
const towns: Record<string, {at: P2, half?: boolean}> = {
  koenji: {at: [12, -6]}, shimokita: {at: [-28, -1]}, ochano: {at: [12, -12]}, hakkei: {at: [-116, -42]}, enoshima: {at: [8, 0], half: true},
}
const wide: Plan = {
  size: [960, 540], k: .62,
  seats: {koenji: [430, 108], shinjuku: [650, 114], ochano: [812, 112], shimokita: [522, 238], shibuya: [662, 246], yokohama: [478, 331], hakkei: [442, 408], fujisawa: [142, 312], enoshima: [196, 362]},
  rails: {
    'koenji-shinjuku': [['koenji', 12, -6], [500, 106], [590, 108], [650, 114]],
    'shinjuku-ochano': [[650, 114], [700, 128], [745, 122], ['ochano', -42, -12], ['ochano', 12, -12]],
    'shinjuku-shibuya': [[650, 114], [656, 180], [662, 246]],
    'shimokita-shibuya': [['shimokita', -28, -1], ['shimokita', 88, -1], [625, 240], [662, 246]],
    'yokohama-shibuya': [[478, 331], [540, 328], [606, 318], [655, 290], [662, 246]],
    'hakkei-yokohama': [['hakkei', -116, -42], ['hakkei', -120, -94], [447, 352], [478, 331]],
    'fujisawa-yokohama': [[142, 312], [220, 322], [330, 326], [410, 318], [478, 331]],
    'fujisawa-enoshima': [[142, 312], [132, 340], [142, 361], ['enoshima', 50, 0], ['enoshima', 8, 0]],
  },
  sea: [
    [[906, -20], [900, 40], [886, 78], [890, 112], [880, 152], [866, 190], [838, 216], [812, 222], [800, 246], [774, 262], [766, 284], [798, 290], [806, 312], [762, 322], [700, 326], [664, 338], [640, 354], [604, 352], [572, 340], [536, 340], [522, 348], [528, 362], [500, 364], ['hakkei', -44, -92], ['hakkei', 40, -60], ['hakkei', 75, -20], ['hakkei', 75, 9], [592, 452], [624, 476], [642, 510], [640, 700], [1300, 700], [1300, -300], [906, -300]],
    [[-20, 384], [60, 380], [120, 379], ['enoshima', 50, -26], ['enoshima', 20, -60], ['enoshima', -80, -60], ['enoshima', -114, -34], [296, 386], [326, 402], [346, 432], [344, 470], [358, 510], [366, 700], [-400, 700], [-400, 384]],
  ],
  spurs: [
    [['ochano', 66, -12], [866, 110], [874, 84], [880, 40], [886, -20]], [['shimokita', -86, -1], [440, 238], [380, 240], [300, 230], [226, 224], [140, 236], [60, 228], [-20, 236]],
    [['hakkei', -114, 48], [444, 486], [464, 514], [512, 538], [544, 580]],
  ],
  over: [['hakkei', 73, -41], [600, 409], [626, 414]],
  isles: [[[616, 412], [628, 403], [650, 402], [666, 411], [664, 426], [644, 433], [622, 428]]],
  rivers: [
    {line: [[-20, 104], [60, 120], [130, 166], [215, 216], [310, 264], [400, 294], [520, 305], [640, 307], [720, 300], [772, 290]], from: 3, to: 7},
    {line: [['ochano', -42, -47], [742, 94], [690, 76], [630, 60], [560, 44], [506, 20], [490, -20]], from: 11, to: 3}, {line: [['ochano', 66, -47], [872, 90], [900, 92]], from: 12, to: 14},
    {line: [[262, 262], [242, 300], [218, 326], ['enoshima', -17, 22]], from: 1, to: 10},
    {line: [[26, 214], [58, 268], [78, 330], [72, 392]], from: 1, to: 7},
  ],
  hills: [
    [[-20, 186], [30, 190], [50, 236], [44, 300], [18, 344], [-20, 350]],
    [[168, 30], [236, 8], [312, 26], [334, 70], [288, 112], [214, 122], [160, 88]],
    [[104, 214], [176, 236], [262, 286], [240, 306], [176, 288], [100, 254]],
    [[290, 344], [352, 338], [396, 350], [402, 400], [392, 452], [352, 418], [300, 380]],
    [[396, 512], [440, 492], [520, 490], [582, 480], [616, 508], [620, 570], [390, 570]],
    [[722, 160], [744, 154], [758, 168], [750, 188], [728, 190], [716, 176]], [[634, 406], [650, 405], [662, 413], [660, 423], [645, 429], [634, 424]],
  ],
  city: [[690, 160, 330, 210], [540, 330, 170, 70], [150, 330, 120, 50], [420, 420, 90, 70]],
  roads: [
    {line: [['ochano', -2, 109], [800, 206], [772, 236], [736, 266], [700, 288], [610, 336], [500, 346], [400, 338], [300, 340], [210, 338], [100, 330], [-20, 336]], wide: 4},
    {line: [['koenji', -70, -6], [344, 114], [318, 140], [250, 180], [160, 188], [90, 150], [-20, 136]], wide: 4},
    {line: [[-20, 368], [70, 366], [130, 368], ['enoshima', 50, -12]], wide: 4}, {line: [['enoshima', -114, -12], [296, 372], [330, 392], [356, 430], [354, 470], [370, 512], [376, 570]], wide: 4},
    {line: [['hakkei', -64, -92], [486, 346]], wide: 5}, {line: [['hakkei', -64, 48], [480, 486], [520, 512], [566, 570]], wide: 5}, {line: [['hakkei', -138, -4], [386, 436], [356, 430]], wide: 4},
  ],
  beach: [420, 330],
  words: {koenji: ['koenji', -42, 118], shimokita: ['shimokita', 0, 51], ochano: ['ochano', 0, 112], hakkei: ['hakkei', -48, 50], enoshima: ['enoshima', -168, -190]}, seas: {'东京湾': [768, 412], '相模湾': [64, 470]},
}
const tall: Plan = {
  size: [300, 650], k: .34,
  seats: {koenji: [78, 130], shinjuku: [165, 128], ochano: [246, 126], shimokita: [106, 262], shibuya: [184, 264], yokohama: [130, 376], hakkei: [140, 455], fujisawa: [30, 396], enoshima: [48, 440]},
  rails: {
    'koenji-shinjuku': [['koenji', 12, -6], [120, 126], [165, 128]], 'shinjuku-ochano': [[165, 128], [196, 134], ['ochano', -42, -12], ['ochano', 12, -12]], 'shinjuku-shibuya': [[165, 128], [176, 196], [184, 264]],
    'shimokita-shibuya': [['shimokita', -28, -1], ['shimokita', 88, -1], [184, 264]], 'yokohama-shibuya': [[130, 376], [160, 350], [184, 312], [184, 264]], 'hakkei-yokohama': [['hakkei', -116, -42], ['hakkei', -120, -94], [140, 400], [130, 376]],
    'fujisawa-yokohama': [[30, 396], [80, 382], [130, 376]], 'fujisawa-enoshima': [[30, 396], [22, 418], [24, 438], ['enoshima', 50, 0], ['enoshima', 8, 0]],
  },
  sea: [
    [[292, -20], [288, 60], [282, 112], [274, 188], [256, 214], [246, 240], [232, 262], [228, 300], [246, 308], [242, 328], [206, 346], [176, 354], [162, 364], [158, 386], [168, 396], [162, 416], ['hakkei', -44, -92], ['hakkei', 40, -60], ['hakkei', 75, -20], ['hakkei', 75, 9], [222, 492], [240, 522], [246, 580], [238, 900], [500, 900], [500, -300], [292, -300]],
    [[-20, 452], ['enoshima', 50, -26], ['enoshima', 20, -60], ['enoshima', -80, -60], ['enoshima', -114, -34], [100, 458], [110, 484], [106, 530], [114, 580], [128, 900], [-200, 900], [-200, 452]],
  ],
  spurs: [[['ochano', 66, -12], [272, 124], [276, 90], [280, 40], [284, -20]], [['shimokita', -86, -1], [60, 263], [20, 254], [-20, 262]], [['hakkei', -114, 48], [142, 500], [150, 560], [156, 680]]],
  over: [['hakkei', 73, -41], [214, 456], [228, 458]],
  isles: [[[222, 455], [230, 450], [242, 451], [250, 458], [244, 466], [228, 465]]],
  rivers: [
    {line: [[-20, 236], [40, 300], [104, 324], [170, 326], [232, 304]], from: 2, to: 5}, {line: [['ochano', -42, -47], [204, 108], [176, 92], [150, 60], [146, -20]], from: 6, to: 2}, {line: [['ochano', 66, -47], [276, 114], [290, 114]], from: 7, to: 8},
    {line: [[36, 340], [66, 384], ['enoshima', -17, 22]], from: 1, to: 5},
  ],
  hills: [[[-20, 290], [16, 300], [44, 332], [36, 364], [-20, 372]], [[-20, 60], [16, 66], [26, 110], [14, 170], [-20, 180]], [[96, 392], [122, 396], [124, 430], [116, 470], [100, 446]], [[232, 452], [242, 453], [247, 458], [242, 464], [232, 463]], [[116, 520], [170, 512], [214, 508], [232, 540], [236, 620], [226, 680], [134, 680], [118, 590]]],
  city: [[180, 180, 170, 170], [140, 380, 90, 50]],
  roads: [
    {line: [['ochano', -2, 109], [236, 196], [224, 250], [212, 312], [170, 362], [120, 388], [60, 392], [-20, 412]], wide: 3}, {line: [[-20, 446], ['enoshima', 50, -12]], wide: 2}, {line: [['enoshima', -114, -12], [104, 450], [118, 486], [116, 530], [124, 580], [136, 680]], wide: 2},
    {line: [['hakkei', -64, -92], [138, 386]], wide: 3}, {line: [['hakkei', -64, 48], [166, 520], [190, 580], [196, 680]], wide: 3},
  ],
  beach: [130, 420],
  words: {koenji: ['koenji', -42, 122], shimokita: ['shimokita', 0, 54], ochano: ['ochano', -4, 116], hakkei: ['hakkei', -48, 54], enoshima: ['enoshima', -36, -276]}, seas: {'东京湾': [252, 412], '相模湾': [56, 596]},
}
const hash = (x: number, y: number) => { let h = x * 374761393 + y * 668265263 | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
/** Corners cut off, twice: a line drawn by hand. Points that stand twice are kept. */
const soft = (p: readonly P2[], closed = false, n = 2): P2[] => {
  let q = [...p]
  for (; n > 0; n--) {
    const r: P2[] = closed ? [] : [q[0]]
    for (let i = 0; i < q.length - (closed ? 0 : 1); i++) { const a = q[i], b = q[(i + 1) % q.length]; r.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]) }
    if (!closed) r.push(q[q.length - 1])
    q = r
  }
  return q
}

/** The edge of a wood: a round shape with bays and tongues. */
const rough = (p: readonly P2[], step: number): P2[] => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); return Array.from({length: n}, (_, e): P2 => { const k = e / n, off = (hash(Math.round(a[0]) + e * 7, Math.round(a[1]) + i) - .5) * step * .75; return [a[0] + (b[0] - a[0]) * k - (b[1] - a[1]) / l * off, a[1] + (b[1] - a[1]) * k + (b[0] - a[0]) / l * off] }) })

// ——— The towns, stored as numbers of tones like their maps.
interface Small { w: number, h: number, px: Uint8Array }
const stock = new Map<string, Small>(), asked = new Set<string>()
/** The size of the towns that suits this stage best. */
const scale = (w: number, h: number, p: Plan) => { const want = p.k * Math.min(w / p.size[0], h / p.size[1]) * 1.02, all = stamps.koenji.map(s => s[0]); return all.reduce((a, b) => Math.abs(b - want) < Math.abs(a - want) ? b : a) }
const plan = (upright: boolean) => upright ? tall : wide
/** Fetch the small towns, so that they are there when the country is looked at. */
export function fetchTowns(W: number, H: number, upright: boolean) {
  const k = scale(W, H, plan(upright))
  for (const [name, all] of Object.entries(stamps)) {
    const id = name + k, [, , , w, h] = all.find(s => s[0] === k)!
    if (asked.has(id)) continue
    asked.add(id); const img = new Image(); img.src = `${import.meta.env.BASE_URL}maps/${name}-s${k}.webp?${edition}`
    img.decode().then(() => {
      const p = sheet(w, h), d = p.getContext('2d', {willReadFrequently: true})!; d.drawImage(img, 0, 0)
      const from = d.getImageData(0, 0, w, h).data, px = new Uint8Array(w * h); for (let i = 0; i < px.length; i++) px[i] = from[i * 4] >> 2
      stock.set(id, {w, h, px})
    }, () => { setTimeout(() => asked.delete(id), 4000) })
  }
}

export class Region {
  readonly k: number
  private readonly out: Uint8Array
  private readonly pix = new Map<Mode, Pix>()
  private readonly plan: Plan
  constructor(readonly w: number, readonly h: number, tall: boolean, readonly full: boolean) {
    this.plan = plan(tall); this.k = scale(w, h, this.plan); this.out = this.ink()
  }
  /** Where a point of the plan lies on the stage. */
  private at(p: Spot): P2 {
    if (p.length === 2) return [p[0] * this.w / this.plan.size[0], p[1] * this.h / this.plan.size[1]]
    const [name, X, Z] = p, t = towns[name], s = this.seat(name), k = t.half ? -this.k : this.k
    return [s[0] + (X - t.at[0]) * k, s[1] + (Z - t.at[1]) * k]
  }
  /** A station, or a place where one changes. */
  seat(name: string): P2 { const [x, y] = this.at(this.plan.seats[name]); return [Math.round(x), Math.round(y)] }
  has(name: string) { return name in towns }
  /** The names of the seas, and where they lie. */
  get seas(): [string, P2][] { return Object.entries(this.plan.seas).map(([n, p]) => [n, this.at(p)]) }
  /** The middle of the upper edge of a name. */
  word(name: string): P2 { return this.at(this.plan.words[name]) }
  /** The ground a town covers: left, right, top, bottom. */
  bounds(name: string): readonly [number, number, number, number] {
    const [k, x, y, w, h] = stamps[name].find(s => s[0] === this.k)!, a = this.at([name, x, y]), b = this.at([name, x + w / k, y + h / k])
    return [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]
  }
  /** Points of the plan on the stage. Those of a town are kept as they are when corners are cut off. */
  private line(p: Line) { return p.flatMap(q => q.length === 3 ? [this.at(q), this.at(q)] : [this.at(q)]) }
  /** The way of a line between two stations, over the stage. */
  readonly ways = new Map<string, P2[]>()
  way(from: string, to: string): P2[] {
    const id = from + '-' + to; let w = this.ways.get(id)
    if (!w) { const {rails} = this.plan, back = rails[to + '-' + from]; w = soft(this.line(rails[id] ?? back), false, 3); if (!rails[id]) w.reverse(); this.ways.set(id, w) }
    return w
  }
  drawn(mode: Mode): Pix {
    let p = this.pix.get(mode)
    if (!p) {
      p = sheet(this.w, this.h); const d = p.getContext('2d')!, im = d.createImageData(this.w, this.h), px = new Uint32Array(im.data.buffer), ink = looks[mode].map(c => { const n = parseInt(c.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0 })
      for (let i = 0; i < px.length; i++) px[i] = ink[this.out[i]]
      d.putImageData(im, 0, 0); this.pix.set(mode, p)
    }
    return p
  }
  private ink() {
    const {w: W, h: H, plan: P, k} = this, q = new Uint8Array(W * H).fill(T.land), free = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H, big = k / .62
    const set = (x: number, y: number, t: number) => { if (free(x, y)) q[y * W + x] = t }, get = (x: number, y: number) => free(x, y) ? q[y * W + x] : 0
    const fill = (p: readonly P2[], t: number, on: (now: number) => boolean = () => true) => {
      for (let y = 0; y < H; y++) {
        const cut: number[] = []
        for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], v = y + .5; if (a[1] > v !== b[1] > v) cut.push(a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])) }
        cut.sort((a, b) => a - b)
        for (let i = 0; i + 1 < cut.length; i += 2) for (let x = Math.max(0, Math.round(cut[i])); x < Math.min(W, Math.round(cut[i + 1])); x++) if (on(q[y * W + x])) q[y * W + x] = t
      }
    }
    /** A line of one width, or one that grows from one to another. */
    const line = (p: readonly P2[], a: number, t: number, on: (now: number) => boolean = () => true, b = a) => {
      const long = p.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - p[i][0], v[1] - p[i][1]), 0); let gone = 0
      for (let i = 1; i < p.length; i++) {
        const [u0, v0] = p[i - 1], [u1, v1] = p[i], far = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.ceil(far * 1.6))
        for (let e = 0; e <= n; e++) { const r = (a + (b - a) * (gone + far * e / n) / long) / 2, x = u0 + (u1 - u0) * e / n, y = v0 + (v1 - v0) * e / n; for (let v = Math.round(y - r); v < Math.round(y + r); v++) for (let u = Math.round(x - r); u < Math.round(x + r); u++) if ((r < 2 || Math.hypot(u + .5 - x, v + .5 - y) <= r + .2) && on(get(u, v))) set(u, v, t) }
        gone += far
      }
    }
    const land = (t: number) => t === T.land || t === T.green
    /** Whether something lies straight beside a cell, at most so many cells away. */
    const beside = (of: Uint8Array, x: number, y: number, far: number, is: (t: number) => boolean) => { const i = y * W + x; for (let d = 1; d <= far; d++) if (x >= d && is(of[i - d]) || x + d < W && is(of[i + d]) || y >= d && is(of[i - d * W]) || y + d < H && is(of[i + d * W])) return true; return false }
    for (const s of P.sea) fill(soft(this.line(s), true), T.water)
    for (const s of P.isles) fill(soft(this.line(s), true, 1), T.land)
    // Sand along the open sea, stone along the bay.
    {
      const [bx, by] = this.at(P.beach), before = q.slice(), wet = (t: number) => t === T.water
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (land(before[y * W + x])) { const sand = x < bx && y > by; if (beside(before, x, y, sand ? 4 : 2, wet)) q[y * W + x] = sand ? T.sand : T.walk }
    }
    // Hills, and rivers with banks of grass.
    const hill = new Uint8Array(W * H)
    for (const p of P.hills) fill(soft(rough(p.map(v => this.at(v)), 15 * big), true), T.green, land)
    for (let i = 0; i < W * H; i++) hill[i] = +(q[i] === T.green)
    const rivers = P.rivers.map(r => ({way: soft(this.line(r.line)), from: Math.max(1.4, r.from * big), to: Math.max(2, r.to * big)})), firm = (t: number) => land(t) || t === T.sand || t === T.walk
    for (const r of rivers) line(r.way, r.from + 5, T.green, land, r.to + 5)
    const dry = q.slice(); for (const r of rivers) line(r.way, r.from, T.water, firm, r.to)
    const brook = dry.map((t, i) => +(t !== T.water && q[i] === T.water))
    const roads = P.roads.map(r => ({way: soft(this.line(r.line)), wide: Math.max(2, Math.round(r.wide * big))})); for (const r of roads) line(r.way, r.wide, T.road)
    const rails = Object.keys(P.rails).map(id => this.way(...id.split('-') as [string, string]))
    const spurs = P.spurs.map(p => soft(this.line(p))), over = soft(this.line(P.over)); for (const p of spurs) line(p, 5, T.rail); for (const p of spurs) line(p, 3, T.bed)
    for (const p of rails) line(p, 5, T.rail); for (const p of rails) line(p, 3, T.mark)
    line(over, 2, T.line)
    // The towns themselves.
    const own = new Uint8Array(W * H)
    for (const name of Object.keys(towns)) {
      const s = stock.get(name + k); if (!s) continue
      const [l, , t] = this.bounds(name).map(Math.round), half = towns[name].half
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
        let v = s.px[half ? s.px.length - 1 - y * s.w - x : y * s.w + x]; if (!v || !free(l + x, t + y)) continue
        // Turned round, light still falls from the upper left.
        if (half) v = v >= T.tree && v <= T.tree + 2 ? T.tree * 2 + 2 - v : v >= T.roof && v < T.deck && (v - T.roof) % 4 !== 1 && (v - T.roof) % 4 !== 3 ? v + ((v - T.roof) % 4 ? -2 : 2) : v
        set(l + x, t + y, v >= T.water && v < T.sand ? T.water : v); own[(t + y) * W + l + x] = 1; if (name === 'ochano') brook[(t + y) * W + l + x] = 1
      }
    }
    // A city goes on round them, only as a trace: blocks of three by two houses with lanes between them.
    {
      const s = Math.max(.5, .68 * big), across = 48 * s, down = 30 * s, lane = Math.max(2, 4.2 * s), built = own.map((o, i) => +(o || q[i] !== T.land)), rows = built.slice()
      // Two cells round everything stay empty.
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!rows[i]) rows[i] = +(x > 0 && built[i - 1] || x > 1 && built[i - 2] || x < W - 1 && built[i + 1] || x < W - 2 && built[i + 2]) }
      const clear = rows.map((t, i) => +!(t || i >= W && rows[i - W] || i >= W * 2 && rows[i - W * 2] || rows[i + W] || rows[i + W * 2]))
      const city = P.city.map(([x, y, a, b]) => [...this.at([x, y]), a * W / P.size[0], b * H / P.size[1]]), pale = (x: number, y: number) => { let f = 9; for (const [a, b, u, v] of city) f = Math.min(f, ((x - a) / u) ** 2 + ((y - b) / v) ** 2); return f < .36 ? 0 : f < .64 ? 3 : f < 1 ? 6 : -1 }
      const tint = (x: number, y: number, t: number) => { const p = pale(x, y); if (p >= 0 && free(x, y) && clear[y * W + x]) q[y * W + x] = T.ghost + t + p }
      for (let j = -1; j <= H / down; j++) for (let i = -1; i <= W / across + 1; i++) {
        const X = i * across + (hash(j, 3) * 16 - 8) * (j & 1) * s, Z = j * down
        for (let y = Math.round(Z - lane / 2); y < Math.round(Z + lane / 2); y++) for (let x = Math.round(X); x < Math.round(X + across); x++) tint(x, y, 2)
        for (let y = Math.round(Z + lane / 2); y < Math.round(Z + down - lane / 2); y++) for (let x = Math.round(X - lane / 2); x < Math.round(X + lane / 2); x++) tint(x, y, 2)
        for (let b = 0; b < 2; b++) for (let a = 0; a < 3; a++) {
          const r = hash(i * 3 + a, j * 2 + b), e = hash(j * 2 + b + 40, i * 3 + a), w = Math.round((10.4 + r * 2.6) * s), h = Math.round((8.6 + e * 2.6) * s), x = Math.round(X + lane / 2 + (1 + a * 14.3) * s), y = Math.round(Z + lane / 2 + (.8 + b * 12.4) * s), p = pale(x + w / 2, y + h / 2)
          if (r < .1 || p < 0) continue
          let whole = true; for (let v = 0; v < h && whole; v++) for (let u = 0; u < w; u++) if (free(x + u, y + v) && !clear[(y + v) * W + x + u]) { whole = false; break }
          if (whole) for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) set(x + u, y + v, T.ghost + p + (r < .55 ? +(u >= w / 2) : +(v >= h / 2)))
        }
      }
    }
    // Woods on the hills, tree on tree.
    {
      const on = (x: number, y: number) => free(x, y) && q[y * W + x] === T.green && hill[y * W + x] && !own[y * W + x], step = Math.max(3.4, 4.7 * big), wood: [number, number, number][] = [], ground = q.slice()
      for (let j = 0; j < H / step; j++) for (let i = 0; i < W / step; i++) {
        const x = Math.round((i + .5 + (hash(i, j) - .5) * .9) * step), y = Math.round((j + .5 + (hash(j, i) - .5) * .9) * step), r = (2.3 + hash(i + 9, j) * 1.5) * Math.max(.76, big), n = Math.ceil(r) + 1
        if (hash(i, j + 50) < .93 && [[-n, 0], [n, 0], [0, -n], [0, n], [0, 0]].every(([u, v]) => !free(x + u, y + v) || ground[(y + v) * W + x + u] === T.green && hill[(y + v) * W + x + u])) wood.push([x, y, r])
      }
      for (const [x, y, r] of wood) {
        const n = Math.ceil(r)
        for (let v = -n; v <= n + 1; v++) for (let u = -n; u <= n + 1; u++) {
          const f = u * u + v * v, t = get(x + u, y + v), tree = t >= T.tree && t < T.hedge
          if (f <= r * r + .4) { if (tree || on(x + u, y + v)) set(x + u, y + v, (v + 1.2) * (v + 1.2) + u * u > r * r ? T.tree + 3 : u + v < -r * .5 ? T.tree : u + v > r * .7 ? T.tree + 2 : T.tree + 1) }
          else if (u * u + (v - 1) * (v - 1) <= r * r + .4 && on(x + u, y + v)) set(x + u, y + v, T.green + 1)
        }
      }
    }
    // Stations.
    for (const name of Object.keys(P.seats)) { const [x, y] = this.seat(name), r = name in towns ? 4 : 3.4; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const f = Math.hypot(u, v); if (f <= r) set(x + u, y + v, f > r - 1.3 ? T.rail : T.mark) } }
    // The sea: foam along the shore, and small waves.
    const sea = q.slice(), shore = (t: number) => t !== T.water && t !== T.line && t < T.deck && t !== T.rail && t !== T.mark && t !== T.road
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (sea[i] !== T.water || brook[i]) continue
      if (beside(sea, x, y, 2, shore)) { q[i] = T.water + 1; continue }
      const gx = Math.floor(x / 26), gy = Math.floor(y / 13); if (hash(gx + 7, gy) >= .2) continue
      const wx = x - gx * 26 - Math.floor(hash(gx, gy) * 14), wy = y - gy * 13 - Math.floor(hash(gy, gx) * 7)
      if (wy === 2 && (wx > 1 && wx < 5 || wx > 7 && wx < 11) || wy === 1 && (wx === 1 || wx === 5 || wx === 6 || wx === 7 || wx === 11)) q[i] = T.water + 2
    }
    return q
  }
}
let last: Region | undefined
/** The country at the size of the stage. The towns come into it as soon as they are there. */
export function region(w: number, h: number, tall: boolean) {
  fetchTowns(w, h, tall)
  const k = scale(w, h, plan(tall)), full = Object.keys(towns).every(n => stock.has(n + k))
  if (!last || last.w !== w || last.h !== h || last.full !== full) last = new Region(w, h, tall, full)
  return last
}
