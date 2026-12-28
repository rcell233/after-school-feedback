// Upper right: a round piece of the map, turned by quarters the way the lens looks. A crisp disc with a dark lower rim. Click it, or press M, for the whole map.
import {clamp as limit, type V2} from '../engine/math'
import type {Mode, Place} from '../world/types'
import {actual, car, districtOf, hereLevel, layerOf, position} from './cartography'
import {chartOf, drawn, onto, type Chart} from './charts'
import {clamp, type Kit} from './kit'
import {looks, table, tones} from './mapInk'
import type {Box} from './marks'
import {bake, pal, pen, sheet, type, type Pix} from './pix'
import {disc} from './signs'

/** Cells to a metre at the three sizes the wheel goes through; and the same in a room. */
const spans = [3, 2, 1], rooms = [8, 5, 4]
/** Its half width in cells. */
const R = 36
const arrows = new Map<string, Pix>()
/** Where someone stands and which way they look, in sixteenths of a turn from "down the picture". */
export function pointer(dir: number, c: readonly string[], edge: string): Pix {
  const id = dir + c[1] + edge
  let p = arrows.get(id)
  if (!p) {
    const N = 13, a = dir * Math.PI / 8, cs = Math.cos(a), sn = Math.sin(a), shape: V2[] = [[0, 5], [-3.9, -3.6], [0, -2], [3.9, -3.6]]
    // Turned back into the shape's own frame: it points down there.
    const local = (x: number, y: number): V2 => { const u = x - 6, v = y - 6; return [u * cs - v * sn, u * sn + v * cs] }
    const inside = ([x, y]: V2) => { let k = false; for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = shape[i], [xj, yj] = shape[j]; if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k } return k }
    const on = (x: number, y: number) => inside(local(x, y)), near = (x: number, y: number) => on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)
    p = bake(N, N, (x, y) => on(x, y) ? c[1] : near(x, y) ? pal.cream : near(x - 1, y) || near(x + 1, y) || near(x, y - 1) || near(x, y + 1) ? edge : 0)
    arrows.set(id, p)
  }
  return p
}
const flags = new Map<string, Pix>()
/** The mark of a chosen place, or a smaller one. Its tip is at the middle of its foot. */
export function flag(c: readonly string[], edge: string, small = false): Pix {
  const id = c[1] + edge + small
  let p = flags.get(id)
  if (!p) {
    const m = small ? 4 : 6, r = small ? 14 : 29, foot = small ? 10.6 : 15.6, on = (x: number, y: number) => (x - m) ** 2 + (y - m) ** 2 <= r || y > m && Math.abs(x - m) <= (foot - y) * .56, rim = (x: number, y: number) => on(x, y) && !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))
    flags.set(id, p = bake(m * 2 + 1, small ? 12 : 17, (x, y) => !on(x, y) ? 0 : rim(x, y) ? edge : (x - m) ** 2 + (y - m) ** 2 <= (small ? 1 : 5) ? '#ffffff' : x + y < m * 1.5 ? c[0] : x > m * 1.4 || y > m * 1.7 ? c[2] : c[1]))
  }
  return p
}
/** A way over whole cells: dashes that move in its direction, in the colour of whoever leads. */
export function march(d: CanvasRenderingContext2D, pts: readonly V2[], t: number, fat: number, seen: readonly number[] | undefined, kit: Kit) {
  const cells: V2[] = []
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))))
    for (let k = i > 1 ? 1 : 0; k <= n; k++) { const p: V2 = [Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)], q = cells[cells.length - 1]; if (!q || q[0] !== p[0] || q[1] !== p[1]) cells.push(p) }
  }
  const o = fat >> 1, on = ([x, y]: V2) => !seen || x > seen[0] - 4 && x < seen[1] + 4 && y > seen[2] - 4 && y < seen[3] + 4, run = Math.floor(t * 9), long = fat * 3 + 2, lit = fat * 2, tone = kit.tone()
  const show = cells.filter((c, i) => ((i - run) % long + long) % long < lit && on(c))
  d.fillStyle = kit.ink.line; for (const c of show) d.fillRect(c[0] - o - 1, c[1] - o - 1, fat + 2, fat + 2)
  d.fillStyle = kit.dark ? tone[1] : tone[2]; for (const c of show) d.fillRect(c[0] - o, c[1] - o, fat, fat)
}

export class Minimap {
  /** Put away with the I key. */
  off = false
  private size = 1
  /** Quarter turns against the town, and how the piece was drawn before something else is shown, which fades. */
  private turn = 0
  private shown = ''
  private was = 0
  private lens = sheet(4, 4)
  private past = sheet(4, 4)
  constructor(private kit: Kit) {}
  private fit(c: Chart) { const want = (c.town ? spans : rooms)[this.size]; return c.sizes.reduce((a, b) => Math.abs(b.k - want) < Math.abs(a.k - want) ? b : a) }
  /** The piece of a place one is on the way to, so that it is there on arrival. */
  fetch(id: Place, mode: Mode) { const c = chartOf(districtOf(this.kit.game, id), layerOf(id)); drawn(c, this.fit(c), mode) }
  draw(t: number, dt: number): Box | undefined {
    const {kit} = this, {S, hands} = kit, g = kit.game, {w} = g
    if (this.off) return
    const layer = hereLevel(g), d = districtOf(g, w.id), at = actual(g), here = layer === car ? at.at! : position(at), c = chartOf(d, layer), yaw = g.screen.yaw + (layer === car ? 0 : w.frame.angle)
    const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), quarter = Math.PI / 2, place = d.name + layer
    // The map turns by quarters, and only when the lens has clearly gone over to the next one.
    if (!this.shown.startsWith(place + '/') || Math.abs(wrap(yaw - this.turn * quarter)) > quarter * .6) this.turn = (Math.round(yaw / quarter) % 4 + 4) % 4
    const size = this.fit(c), {k} = size, id = [place, this.turn, k, kit.mode].join('/')
    const cx = S.w - 14 - R, cy = 13 + R, {d: out, m: z} = S, side = R * 2 * z, turn = this.turn * quarter, cs = Math.round(Math.cos(turn)), sn = Math.round(Math.sin(turn))
    if (this.shown !== id) { if (this.shown && this.lens.width === side) { [this.lens, this.past] = [this.past, this.lens]; this.was = t } this.shown = id }
    /** From metres of the town to cells round the middle: up on it is where the lens looks. */
    const spot = ([X, Z]: V2): V2 => { const x = X - here[0], y = Z - here[1]; return [(x * cs - y * sn) * k, (x * sn + y * cs) * k] }
    {
      const {lens} = this; if (lens.width !== side) lens.width = lens.height = side
      const p = pen(lens), img = drawn(c, size, kit.mode), [u, v] = onto(c, ...here), q = Math.atan2(-c.sn, c.cs) + turn, a = Math.round(Math.cos(q)), b = Math.round(Math.sin(q))
      p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-over'; p.fillStyle = c.town ? looks[kit.mode][tones.land] : table[kit.mode]; p.fillRect(0, 0, side, side)
      // Whole cells of the map, moved by whole points of the screen: crisp, and still smooth.
      if (img) { p.setTransform(a, b, -b, a, side / 2, side / 2); p.drawImage(img, Math.round((size.x - u) * k * z), Math.round((size.y - v) * k * z), size.w * z, size.h * z) }
      p.setTransform(z, 0, 0, z, 0, 0); p.globalCompositeOperation = 'destination-in'; p.drawImage(disc(R * 2, '#000000'), 0, 0)
    }
    out.save(); out.globalAlpha *= kit.dark ? .5 : .3; S.put(disc(R * 2 + 2, '#1a1f4a'), cx - R - 1, cy - R + 1); out.restore()
    out.drawImage(this.lens, cx - R, cy - R, R * 2, R * 2)
    const old = kit.calm ? 0 : 1 - (t - this.was) / .18
    if (old > 0 && this.past.width === side) { out.save(); out.globalAlpha *= Math.min(1, old); out.drawImage(this.past, cx - R, cy - R, R * 2, R * 2); out.restore() }
    const trail = g.destination ? g.guide.trail : undefined; let end: V2 | undefined
    if (trail?.length) {
      const pts: V2[] = [[cx, cy]], far = R - 7
      for (const q of trail) {
        const v = spot(q), l = Math.hypot(...v)
        if (l > far) { const a = pts[pts.length - 1], b: V2 = [cx + v[0], cy + v[1]], e = this.edge([a[0] - cx, a[1] - cy], v, far); pts.push(e === undefined ? b : [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]); break }
        pts.push([cx + v[0], cy + v[1]])
      }
      march(out, pts, t, 2, undefined, kit)
      end = pts[pts.length - 1]
    }
    const face = Math.round((w.player.dir * Math.PI / 4 + yaw - turn) * 8 / Math.PI)
    S.put(pointer((face % 16 + 16) % 16, kit.tone(), kit.dark ? '#1b2356' : '#39427c'), cx - 6, cy - 6)
    hands.add('map', cx - R + 4, cy - R + 4, R * 2 - 8, R * 2 - 8, {label: '漫游地图', cmd: 'map', wheel: e => { this.size = limit(this.size - Math.sign(e.deltaY), 0, 2) }})
    // Where the way leads: a flag, and what it stands for once the mouse is there.
    const to = g.destination
    if (to && end) {
      const x = Math.round(end[0]), y = Math.round(end[1]), name = to.title ?? kit.atlas[to.id].title, left = this.left()
      S.put(flag(kit.tone(), kit.ink.line, true), x - 4, y - 11)
      const r = kit.touch ? 16 : 8; hands.add('follow', x - r, y - 7 - r, r * 2 + 1, r * 2 + 4, {label: name + (left ? '，还有 ' + left : '') + '，沿路线走一段', act: () => g.guide.follow()})
      if (left && (hands.over === 'map' || hands.over === 'follow')) { const p = type(left, kit.chalk); S.put(p, clamp(x - p.width / 2, cx - R, S.w - 6 - p.width), y + 3) }
    }
    return [cx - R, 0, S.w, cy + R]
  }
  /** Where a line leaves the circle, in parts of it. */
  private edge(a: V2, b: V2, r: number) {
    const dx = b[0] - a[0], dy = b[1] - a[1], A = dx * dx + dy * dy, B = a[0] * dx + a[1] * dy, C = a[0] * a[0] + a[1] * a[1] - r * r, q = B * B - A * C
    return A > 0 && q > 0 ? clamp((-B + Math.sqrt(q)) / A) : undefined
  }
  /** How far it still is, as far as that can be walked from here. */
  private left() {
    const m = this.kit.game.guide.rest
    return m > 0 ? m > 1000 ? (m / 1000).toFixed(1) + ' km' : Math.max(1, Math.round(m)) + ' m' : ''
  }
}
