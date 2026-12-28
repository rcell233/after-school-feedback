// The map: the town from straight above, and whoever leads standing in it. One wheel goes all the way, from the lines between the towns down into the rooms of a house. A click on a place is where the walk goes next.
import type {V2} from '../engine/math'
import {districtFor, districts, type District} from '../world/layout'
import {isPlatform, ride} from '../world/network'
import {route} from '../world/stops'
import type {Place} from '../world/types'
import {Overview} from './atlasOverview'
import {atlasJourney, continuesOnPlan, releaseAtlasSearch, type AtlasLeg, type Trace} from './atlasRoute'
import {actual, car, closestMark, districtNames, districtOf, furnishing, hereLevel, inRoom, layerOf, leaf, local, planFor, position, street, towerBase} from './cartography'
import {ahead, chartOf, drawn, facing, from, houseOf, houses, onto, type Chart, type House} from './charts'
import {cabinPins, currentPin, destinationPin, homePlaces, localPins, locate, mapPoint, pinFor, pinsForSearch, type Pin} from './cartographyPlaces'
import {Field} from './field'
import {edged, flat} from './icons'
import {clamp, ease, spring, type Kit, type P2, type Page} from './kit'
import {flag, march} from './minimap'
import {looks, table, tones} from './mapInk'
import {Paper, fine} from './paper'
import {bake, plate, type, type Pix} from './pix'
import {Scroll} from './scroll'
import {back} from './signs'

type Rect = [x0: number, x1: number, y0: number, y1: number]
interface View { d: District, layer: string, regional: boolean, centre: V2 }
/** The middle of what is seen, in metres of the map, and how many cells one of them takes. */
interface Lens { centre: V2, ppm: number }
/** A place on the map, in metres of it, and its name if there is room for one: how high above the point it stands, and where it begins. */
interface Spot { pin: Pin, p: V2, dot: boolean, house?: House, name?: Pix, up: number, side: number, box: Rect }
export interface Hit { pin: Pin, box: Rect, at: P2, house?: House }

const dist = (m: number) => m > 1000 ? (m / 1000).toFixed(1) + ' km' : Math.max(1, Math.round(m)) + ' m'
const empty = (): Trace => ({available: true, legs: []})
const inside = ([x, y]: P2, [a, b, c, d]: Rect) => x >= a && x <= b && y >= c && y <= d
/** Rooms are lit at any time: words in them are dark. */
const indoors = {fill: '#39427c', line: '#ffffff', fat: 1}
const dots = new Map<string, Pix>()
/** Where a place is: a small stud. */
function dot(r: number, c: string, edge: string) {
  const id = r + c + edge
  let p = dots.get(id)
  if (!p) dots.set(id, p = bake(r, r, (x, y) => { const e = +(x === 0 || x === r - 1) + +(y === 0 || y === r - 1); return e > 1 ? 0 : e ? edge : c }))
  return p
}
/** What nothing covers, in cells: from left to right and from top to bottom. */
const room = ({S}: Kit): Rect => S.tall ? [0, S.w, 34, S.h - 96] : [0, S.w, 0, S.h]
/** The largest size at which all of a map is seen, as its place among the sizes. A town goes on beyond the stage, rooms keep some air. */
const whole = (kit: Kit, {box: [l, r, t, b], sizes, town}: Chart) => { const [L, R, T, B] = room(kit), w = (R - L) * (town ? 1 : .86), h = (B - T) * (town ? 1.15 : .8); let n = 0; sizes.forEach((s, i) => { if ((r - l) * s.k <= w && (b - t) * s.k <= h) n = i }); return n }
/** The size a map opens at. On an upright stage all of a town would be too small to read. */
const first = (kit: Kit, c: Chart) => { const n = whole(kit, c); return c.town ? Math.max(n, c.sizes.findIndex(s => s.k >= (kit.S.tall ? 3 : 2))) : n }
const middle = ({box: q}: Chart): V2 => [(q[0] + q[1]) / 2, (q[2] + q[3]) / 2]
/** The map that will be needed if it is opened here, fetched while the walkers stand about. */
export function layOut(kit: Kit) { const g = kit.game, c = chartOf(districtOf(g, g.w.id), hereLevel(g)); return !!drawn(c, c.sizes[first(kit, c)], kit.mode) }

export class AtlasPanel implements Page {
  cursor = 'grab'
  view: View
  chosen: Pin
  trace: Trace = empty()
  hits: Hit[] = []
  private hover?: string
  /** Something has been chosen here, or a way was already being followed. */
  private picked = false
  private legs: AtlasLeg[] = []
  private readonly over: Overview
  private readonly paper: Paper
  private readonly field: Field
  private readonly finds = new Scroll()
  private finding = false
  private results: Pin[] = []
  private index?: Pin[]
  private at = 0
  /** The size of the stage. */
  private stood: P2
  private tip = {text: '', at: -9}
  born = -9
  constructor(readonly kit: Kit) {
    const {game: g} = kit, id = g.w.id, d = districtOf(g, id)
    this.paper = new Paper(kit)
    this.over = new Overview(kit)
    this.view = {d, regional: false, layer: hereLevel(g), centre: [0, 0]}
    this.chosen = g.destination ? destinationPin(g, g.destination) : g.selected === id ? currentPin(g) : pinFor(g, g.selected)
    this.field = new Field(kit, '搜索地点', '搜索地点')
    this.listen()
    this.sync(); this.recentre(true); this.stood = [kit.S.w, kit.S.h]
    this.born = kit.now
    if (g.destination || g.selected !== g.w.id) { this.picked = true; this.calc() }
  }
  get rows() { return fine() }
  leave() { this.field.drop(); this.paper.drop(); releaseAtlasSearch() }
  private get g() { return this.kit.game }

  // ——— The lens: a point of the map, in its metres, and how many cells one of them takes. It glides to where it is sent, and comes to rest only at a size the map was drawn at.
  ppm = 3
  private to: Lens = {centre: [0, 0], ppm: 3}
  /** A point that stays where it is on the stage while the size changes. */
  private pivot?: {p: V2, s: P2, neat: boolean}
  private push: V2 = [0, 0]
  /** One level gives way to another: the old map, and whether one goes in or out. */
  private swap?: {t: number, dur: number, way: number, old: Lens & {c: Chart, regional: boolean}, at: P2}
  get chart(): Chart { return chartOf(this.view.d, this.view.layer) }
  get middle(): P2 { const [l, r, t, b] = room(this.kit); return [(l + r) / 2, (t + b) / 2] }
  /** From metres of the map to the stage, and back. */
  private stage([x, y]: V2): P2 { const v = this.view, [a, b] = this.middle; return [a + (x - v.centre[0]) * this.ppm, b + (y - v.centre[1]) * this.ppm] }
  private sheet([x, y]: P2): V2 { const v = this.view, [a, b] = this.middle; return [v.centre[0] + (x - a) / this.ppm, v.centre[1] + (y - b) / this.ppm] }
  /** From metres of the town to the stage, and back. */
  toStage([X, Z]: V2): P2 { return this.stage(onto(this.chart, X, Z)) }
  toGround(at: P2): V2 { return from(this.chart, ...this.sheet(at)) }
  /** Which of the sizes the lens is sent to. */
  private get n() { const {sizes} = this.chart; return sizes.reduce((a, s, i) => Math.abs(Math.log(s.k / this.to.ppm)) < Math.abs(Math.log(sizes[a].k / this.to.ppm)) ? i : a, 0) }
  /** Where the lens may stand. It stays wherever it is pushed: only where the town ends, or what is drawn round it, it goes no further. `neat`: when it is sent somewhere, a map that fits on the stage lies in its middle. */
  private bound(c: V2, ppm = this.to.ppm, neat = false): V2 {
    const [l, r, t, b] = room(this.kit), {box: [L, R, T, B], sizes, town} = this.chart, s = sizes.reduce((a, q) => Math.abs(Math.log(q.k / ppm)) < Math.abs(Math.log(a.k / ppm)) ? q : a)
    const fit = (v: number, a: number, z: number, cells: number, from: number, to: number) => {
      const far = cells / ppm, mid = (a + z) / 2
      if (neat) { const more = z - a > far * .94 ? (z - a) / 2 - far * .24 : 0; return clamp(v, mid - more, mid + more) }
      const lo = town ? Math.max(a, from + far / 2) : a, hi = town ? Math.min(z, to - far / 2) : z
      return lo < hi ? clamp(v, lo, hi) : mid
    }
    return [fit(c[0], L, R, r - l, s.x, s.x + s.w / s.k), fit(c[1], T, B, b - t, s.y, s.y + s.h / s.k)]
  }
  /** Send the lens somewhere, or put it there at once. */
  go(c: V2, now = false, ppm = this.to.ppm, neat = true) {
    this.push = [0, 0]; this.pivot = undefined
    this.to = {ppm, centre: this.bound(c, ppm, neat)}
    if (now || this.kit.calm) { this.view.centre = this.to.centre; this.ppm = ppm }
  }
  private step(dt: number) {
    const v = this.view, {to} = this, k = this.kit.calm ? 1 : 1 - Math.exp(-dt * 15), [a, b] = this.middle
    if (this.swap && (this.swap.t += dt) >= this.swap.dur) this.swap = undefined
    if (!this.held.size && (this.push[0] || this.push[1])) {
      // What was pushed glides on a little.
      v.centre = to.centre = this.bound([v.centre[0] - this.push[0] * dt / this.ppm, v.centre[1] - this.push[1] * dt / this.ppm])
      const f = Math.exp(-dt * 5.5); this.push = [this.push[0] * f, this.push[1] * f]
      if (Math.hypot(...this.push) < 6) this.push = [0, 0]
      return
    }
    const near = Math.abs(Math.log(to.ppm / this.ppm)) < .004
    this.ppm = near ? to.ppm : this.ppm * Math.pow(to.ppm / this.ppm, k)
    if (this.pivot) {
      const {p, s, neat} = this.pivot
      v.centre = [p[0] - (s[0] - a) / this.ppm, p[1] - (s[1] - b) / this.ppm]
      // At the edge it does not follow the point any longer.
      const c = this.bound(v.centre, this.ppm, neat), f = Math.min(1, Math.abs(Math.log(this.ppm / to.ppm)) * 4); v.centre = to.centre = [c[0] + (v.centre[0] - c[0]) * f, c[1] + (v.centre[1] - c[1]) * f]
      if (near) this.pivot = undefined
    } else if (!this.held.size) {
      const c = this.bound(to.centre, this.ppm), d = Math.hypot(c[0] - v.centre[0], c[1] - v.centre[1]) * this.ppm
      v.centre = d < .3 ? c : [v.centre[0] + (c[0] - v.centre[0]) * k, v.centre[1] + (c[1] - v.centre[1]) * k]
    }
  }
  /** At rest, with its picture there. */
  get still() { return !this.moving && (this.view.regional || !!drawn(this.chart, this.chart.sizes[this.n], this.kit.mode)) }
  get moving() { return !!this.swap || !!this.pivot || this.held.size > 0 || !!(this.push[0] || this.push[1]) || Math.abs(this.ppm / this.to.ppm - 1) > .002 }
  /** A pull at the end of the way leads to the next level. */
  private strain = 0
  private rest = 0
  /** The wheel is turned: closer by a factor, at a point of the stage. So much of it is one size. */
  private size(f: number, at: P2) {
    if (this.swap || this.kit.now < this.rest) return
    const {sizes} = this.chart, n = this.n, lo = whole(this.kit, this.chart), way = Math.sign(Math.log(f)), end = way < 0 ? n <= lo : n >= sizes.length - 1
    if (this.strain * way < 0) this.strain = 0
    this.strain += Math.log(f)
    if (Math.abs(this.strain) < (end ? .3 : .16)) return
    this.strain = 0
    if (end) return way < 0 ? this.out() : this.into(at)
    this.scale(n + way, at); this.rest = this.kit.now + .09
  }
  /** To another of the sizes, about a point of the stage. */
  private scale(n: number, at: P2) {
    const p = this.pivot?.s[0] === at[0] && this.pivot.s[1] === at[1] ? this.pivot.p : this.sheet(at)
    const neat = n < this.n && n <= whole(this.kit, this.chart)
    this.to.ppm = this.chart.sizes[n].k; this.push = [0, 0]; this.pivot = {p, s: at, neat}
    if (this.kit.calm) this.step(1)
  }
  /** Two fingers: the map follows them, and settles at the next size when they are gone. */
  private pinch(f: number, at: P2) {
    if (this.swap) return
    const {sizes} = this.chart, p = this.sheet(at), [a, b] = this.middle
    this.ppm = clamp(this.ppm * f, sizes[whole(this.kit, this.chart)].k * .7, sizes[sizes.length - 1].k * 1.35)
    this.view.centre = [p[0] - (at[0] - a) / this.ppm, p[1] - (at[1] - b) / this.ppm]; this.to = {ppm: this.ppm, centre: this.view.centre}; this.nip = at
  }
  private nip?: P2
  private settle() {
    const at = this.nip, {sizes} = this.chart, lo = whole(this.kit, this.chart); this.nip = undefined
    if (!at) return
    if (this.ppm < sizes[lo].k * .8) { this.to.ppm = sizes[lo].k; return this.out() }
    if (this.ppm > sizes[sizes.length - 1].k * 1.2) { this.scale(sizes.length - 1, at); return this.into(at) }
    this.scale(Math.max(lo, this.n), at)
  }
  /** One step closer or further away, as the keys and a double click ask for it. */
  zoom(n: number, at: P2 = this.middle) {
    const v = this.view
    if (v.regional) { if (n > 0) this.enter(this.over.hit(at) ?? this.over.near(at)); return }
    const now = this.n
    if (n < 0 && now <= whole(this.kit, this.chart)) return this.out()
    if (n > 0 && now >= this.chart.sizes.length - 1) return this.into(at)
    this.strain = 0; this.scale(now + n, at)
  }
  /** From a room to the street it lies in, and from there to the whole line. */
  private out() { const v = this.view; if (!v.regional && v.layer !== street && v.d.town) this.setLayer(street); else this.overview() }
  /** Into the house one is looking at. */
  private into(at: P2) {
    const near = this.hits.filter(h => h.house).map(h => ({h, far: Math.min(Math.hypot(h.at[0] - at[0], h.at[1] - at[1]), inside(at, h.box) ? 0 : 1e9)})).sort((a, b) => a.far - b.far)[0]
    if (near && near.far < 90) this.look(near.h.house!)
  }
  /** Open a house: at the floor the chosen place is on, or at the one it is known for. */
  look(h: House) { this.kit.foley.play('go'); this.setLayer(h.floors.includes(this.chosen.layer) ? this.chosen.layer : layerOf(h.at)) }
  /** What is on the stage now becomes the old picture. */
  private change(way: number, at: P2 = this.middle) {
    const v = this.view
    this.strain = 0; this.rest = this.kit.now + .5; this.hover = undefined; this.glow.clear(); this.pivot = undefined; this.push = [0, 0]; this.nip = undefined
    if (!this.kit.calm && this.born > 0) this.swap = {t: 0, dur: .34, way, at, old: {c: this.chart, regional: v.regional, centre: v.centre, ppm: this.ppm}}
  }
  overview() { const v = this.view; if (v.regional) return; this.change(-1, this.over.seat(v.d)); v.regional = true }
  private enter(d: District) { this.kit.foley.play('go'); this.show(d, d.town ? street : layerOf(homePlaces[d.name])) }
  /** Another map is looked at, or another part of this one. */
  private show(d: District, layer: string, p?: Pin, near = 0) {
    const v = this.view, other = v.d !== d || v.layer !== layer || v.regional, h = houseOf(layer) ?? houseOf(v.layer)
    // A house opens where it stands, and closes there again.
    if (other) this.change(v.regional || layer !== street ? 1 : -1, v.regional ? this.over.seat(d) : h && v.d === d && v.layer === street ? this.toStage(position({id: h.door ?? h.at}, this.g)) : undefined)
    const was = other ? 0 : this.n
    v.d = d; v.layer = layer; v.regional = false
    const c = this.chart, n = Math.min(c.sizes.length - 1, Math.max(first(this.kit, c) + near, was))
    this.go(p ? this.spot(p) : middle(c), other, c.sizes[n].k)
  }
  /** Where a pin lies on its map. */
  private spot(p: Pin): V2 { return onto(chartOf(p.country, p.layer), ...p.mark) }
  private setLayer(name: string) {
    const v = this.view, {g} = this
    if (name === car && g.w.id === 'train') return this.recentre()
    const p = this.chosen.country.name === v.d.name && this.chosen.layer === name ? this.chosen : undefined, here = v.d.name === districtOf(g, g.w.id).name && hereLevel(g) === name ? currentPin(g) : undefined, h = houseOf(v.layer)
    // Out of a house, the street comes into view where that house stands.
    const door = !p && name === street && v.layer !== street && !v.regional && h ? {...pinFor(g, h.at), layer: street, mark: position({id: h.door ?? h.at}, g)} : undefined
    this.show(v.d, name, door ?? p ?? here, door ? 1 : 0)
  }
  private focus(p: Pin) { this.show(p.country, p.layer, p, p.layer === street ? 1 : 0) }
  recentre(now = false) {
    const {g} = this, v = this.view, d = districtOf(g, g.w.id), layer = hereLevel(g), a = actual(g), other = v.d !== d || v.layer !== layer || v.regional
    if (other && !now) this.change(v.regional || layer !== street ? 1 : -1, v.regional ? this.over.seat(d) : undefined)
    const was = now || other ? 0 : this.n
    v.d = d; v.layer = layer; v.regional = false
    const c = this.chart, [X, Z] = layer === car ? a.at! : position(a)
    this.go(onto(c, X, Z), now || other, c.sizes[Math.max(first(this.kit, c), was)].k)
  }

  // ——— What has been chosen.
  private sync() { const {g, chosen: p} = this; g.selected = p.target.id; g.selectedGroup = route.findIndex(r => r.includes(g.selected)) }
  private calc() { this.trace = atlasJourney(this.g, this.chosen.target); this.legs = this.trace.legs; this.lines = undefined }
  select(p: Pin, focus = false, mark = true) {
    const {g} = this
    this.kit.foley.play('go')
    this.chosen = p; this.picked = true; this.hover = undefined; this.pop = this.kit.now
    this.sync(); this.calc()
    // Clicking a real pin, search result or street point starts guidance. Browsing a district, panning and switching floors never change it.
    if (mark) { if (this.trace.reached) g.cancelNavigation(); else if (this.trace.available) g.setDestination(p.target, this.trace) }
    this.closeSearch()
    if (focus) this.focus(p)
  }
  private pop = -9
  /** Something else than the place one is at has been chosen. */
  private get aim() { return this.picked && !this.trace.reached }
  external(id: Place) { this.select(pinFor(this.g, id), true) }
  private pick(at: P2) {
    const v = this.view, {g} = this
    if (this.swap) return
    if (v.regional) { const d = this.over.hit(at); if (d) this.enter(d); return }
    const hit = this.hit(at)
    // A house that is chosen already opens.
    if (hit) { if (hit.house && this.aim && hit.pin.key === this.chosen.key) return this.look(hit.house); return this.select(hit.pin.kind === 'place' ? {...pinFor(g, hit.pin.target.id), label: hit.pin.label} : hit.pin) }
    const p = this.toGround(at), id = v.layer === street ? closestMark(v.d, p) : leaf(v.d, v.layer).find(k => inRoom(k, ...local(k, p), v.layer === towerBase, planFor(k, g)))
    const pin = id && mapPoint(g, v.d, v.layer, id, p)
    if (pin) this.select(pin); else this.say('请选择街道、房间或入口')
  }
  private hit(at: P2) { let best: Hit | undefined; for (const h of this.hits) if (inside(at, h.box) && (!best || Math.hypot(h.at[0] - at[0], h.at[1] - at[1]) < Math.hypot(best.at[0] - at[0], best.at[1] - at[1]))) best = h; return best }
  private say(text: string) { this.tip = {text, at: this.kit.now} }
  travel() { if (this.trace.reached) return this.say('已经到达这里'); this.g.fastTravel(this.chosen.target, this.trace) }
  /** The arrow keys go from place to place, in the order they are seen. */
  shift(dx: number, dy: number) {
    const v = this.view
    if (v.regional) { const d = this.over.next(this.hover ?? v.d.name, dx, dy); if (d) { this.hover = d.name; this.kit.foley.play('move') } return }
    const a = this.hits.find(h => h.pin.key === this.chosen.key), [x, y] = a?.at ?? this.middle
    let next: Pin | undefined, cost = Infinity
    for (const {pin, at: [u, w]} of this.hits) {
      if (pin.key === this.chosen.key) continue
      const along = (u - x) * dx + (w - y) * dy, off = Math.abs((u - x) * dy - (w - y) * dx)
      if (along <= 1) continue
      const n = along + off * 1.8 + off * off / Math.max(6, along)
      if (n < cost) { next = pin; cost = n }
    }
    if (next) { this.select(next); const h = this.hits.find(h => h.pin === next), {S} = this.kit; if (h && !inside(h.at, [S.w * .12, S.w * .88, S.h * .14, S.h * .84])) this.go(this.spot(next)) } else this.go([v.centre[0] + dx * 90 / this.ppm, v.centre[1] + dy * 70 / this.ppm], false, this.to.ppm, false)
  }
  confirm() {
    if (this.finding) return this.choose(this.at)
    if (this.view.regional) { const d = districts.find(d => d.name === (this.hover ?? this.view.d.name)); if (d) this.enter(d); return }
    this.kit.foley.play('go'); this.g.free()
  }
  key(e: KeyboardEvent) {
    const {g} = this
    switch (e.code) {
      case 'Escape': if (this.finding) { this.closeSearch(); return true } return false
      case 'Equal': case 'NumpadAdd': this.zoom(1); return true
      case 'Minus': case 'NumpadSubtract': this.zoom(-1); return true
      case 'KeyQ': this.recentre(); return true
      case 'KeyF': if (!e.repeat && this.picked) this.travel(); return true
      case 'KeyJ': if (g.destination && !e.repeat) { g.free(); g.guide.follow() } return true
      case 'Slash': e.preventDefault(); this.field.input.focus(); return true
    }
    return false
  }

  // ——— Looking for a place by name.
  private search() {
    const q = this.field.text.trim()
    this.index ??= pinsForSearch(this.g)
    this.results = q ? locate(this.index, q) : this.index.filter(a => a.kind === 'place').sort((a, b) => Number(b.country.name === this.view.d.name) - Number(a.country.name === this.view.d.name) || b.rank - a.rank)
    this.at = 0; this.finding = true; this.finds.reset()
  }
  private closeSearch() { this.finding = false; this.field.input.value = ''; this.field.input.blur() }
  private choose(i: number) { if (this.results[i]) this.select(this.results[i], true) }
  private listen() {
    const {input} = this.field
    input.addEventListener('focus', () => this.search())
    input.addEventListener('input', () => this.search())
    input.addEventListener('keydown', e => {
      e.stopPropagation()
      if (e.isComposing) return
      if (e.key === 'Escape') { this.closeSearch(); return }
      if (e.key === 'Enter') { e.preventDefault(); this.choose(this.at); return }
      if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !this.results.length) return
      e.preventDefault()
      this.at = (this.at + (e.key === 'ArrowUp' ? -1 : 1) + this.results.length) % this.results.length
      this.finds.reach(this.at * 19, 19, this.window); this.kit.foley.play('move')
    })
  }
  private window = 100

  // ——— Mouse and fingers over the map itself.
  private held = new Map<number, P2>()
  private from?: P2
  private dragged = false
  private last = {at: 0, p: [0, 0] as P2}
  private trail: {p: P2, t: number}[] = []
  /** What lies over the map. Names are not drawn half under it. */
  private boards: Rect[] = []
  private box: Rect = [0, 0, 0, 0]
  private pull?: number
  down(at: P2, e: PointerEvent) {
    if (this.finding && inside(at, this.box)) { this.pull = at[1]; return }
    if (this.finding) this.closeSearch()
    this.pivot = undefined; this.push = [0, 0]; this.to = {centre: this.view.centre, ppm: this.ppm}
    this.held.set(e.pointerId, at); this.from = at; this.dragged = this.held.size > 1; this.trail = [{p: at, t: e.timeStamp}]
  }
  move(at: P2, e: PointerEvent) {
    if (this.pull !== undefined) { this.finds.by(this.pull - at[1]); this.pull = at[1]; return }
    const was = this.held.get(e.pointerId), v = this.view
    if (!was) {
      if (v.regional) { const d = this.over.hit(at)?.name; if (d !== this.hover) { this.hover = d; if (d) this.kit.foley.play('move') } return }
      const name = this.finding && inside(at, this.box) ? undefined : this.hit(at)?.pin.key
      if (name !== this.hover) { this.hover = name; if (name) this.kit.foley.play('move') }
      return
    }
    this.held.set(e.pointerId, at)
    const other = [...this.held].find(([k]) => k !== e.pointerId)?.[1]
    if (other) {
      this.dragged = true
      const s: P2 = [(at[0] + other[0]) / 2, (at[1] + other[1]) / 2], f = Math.hypot(at[0] - other[0], at[1] - other[1]) / Math.max(1, Math.hypot(was[0] - other[0], was[1] - other[1]))
      if (v.regional) { this.strain += Math.log(f); if (this.strain > .3) { this.strain = 0; this.enter(this.over.hit(s) ?? this.over.near(s)) } } else this.pinch(f, s)
      return
    }
    if (!this.dragged && Math.hypot(at[0] - this.from![0], at[1] - this.from![1]) < 2.2) return
    const d: V2 = this.dragged ? [at[0] - was[0], at[1] - was[1]] : [at[0] - this.from![0], at[1] - this.from![1]]
    this.dragged = true
    if (v.regional || this.swap) return
    v.centre = this.to.centre = this.bound([v.centre[0] - d[0] / this.ppm, v.centre[1] - d[1] / this.ppm], this.ppm)
    this.trail.push({p: at, t: e.timeStamp}); while (this.trail.length > 2 && e.timeStamp - this.trail[0].t > 90) this.trail.shift()
  }
  up(at: P2, e: PointerEvent) {
    this.pull = undefined
    if (!this.held.delete(e.pointerId)) return
    if (this.nip && this.held.size < 2) { this.settle(); this.trail = [] }
    if (e.type === 'pointerup' && !this.dragged) {
      const quick = e.timeStamp - this.last.at < 320 && Math.hypot(at[0] - this.last.p[0], at[1] - this.last.p[1]) < 4
      this.last = {at: quick ? 0 : e.timeStamp, p: at}
      if (quick && !this.view.regional) this.zoom(1, at); else this.pick(at)
    } else if (this.trail.length > 1 && !this.held.size) {
      const a = this.trail[0], b = this.trail[this.trail.length - 1], dt = (b.t - a.t) / 1000
      if (dt > .01 && e.timeStamp - b.t < 60) this.push = [clamp((b.p[0] - a.p[0]) / dt, -900, 900), clamp((b.p[1] - a.p[1]) / dt, -900, 900)]
    }
    if (!this.held.size) { this.from = undefined; this.dragged = false }
  }
  wheel(at: P2, e: WheelEvent) {
    if (this.finding && inside(at, this.box)) return this.finds.wheel(e)
    // The wheel sends the lens closer or further away, as far as it is turned.
    const n = clamp(-e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 300 : 1), -160, 160)
    if (!this.view.regional) return this.size(Math.exp(n * .0021), at)
    if (this.swap || this.kit.now < this.rest) return
    this.strain = Math.max(0, this.strain + n * .0021)
    if (this.strain > .3) { this.strain = 0; this.enter(this.over.hit(at) ?? this.over.near(at)) }
  }

  // ——— Drawing.
  /** Lay a map on the sheet, at the size it was drawn at that comes nearest. Until that is there, another one stands in for it. */
  private lay(c: Chart, q: Lens, alpha = 1) {
    const [a, b] = this.middle, {mode} = this.kit, far = (k: number) => Math.abs(Math.log(k / q.ppm)), list = [...c.sizes].sort((a, b) => far(a.k) - far(b.k))
    for (const [i, s] of list.entries()) { const p = drawn(c, s, mode, !i); if (p) return this.paper.put(p, [a + (s.x - q.centre[0]) * q.ppm, b + (s.y - q.centre[1]) * q.ppm], q.ppm / s.k, alpha) }
  }
  private scene() {
    const {view: v, over, paper, swap: q, kit} = this
    const ground = (c: Chart) => c.town ? looks[kit.mode][tones.land] : table[kit.mode]
    paper.begin(v.regional ? looks[kit.mode][tones.water] : ground(this.chart))
    if (!q) { if (v.regional) over.lay(paper); else { this.lay(this.chart, {centre: v.centre, ppm: this.ppm}); ahead(this.chart, this.n) } return 1 }
    // What one goes into opens where it lies, and what one leaves closes there: both grow or shrink about the same point.
    const e = ease(q.t / q.dur), {old, at, way} = q, [x, y] = this.middle, about = (l: Lens, k: number): Lens => ({ppm: l.ppm * k, centre: [l.centre[0] + (at[0] - x) / l.ppm * (1 - 1 / k), l.centre[1] + (at[1] - y) / l.ppm * (1 - 1 / k)]}), was = way > 0 ? 1 + e * .8 : 1 - e * .4, now = way > 0 ? .6 + e * .4 : 1.5 - e * .5
    if (old.regional) over.lay(paper, at, was); else this.lay(old.c, about(old, was))
    if (v.regional) over.lay(paper, at, now, clamp(e * 1.5)); else { if (!this.chart.town || !old.c.town) paper.veil(ground(this.chart), clamp(e * 1.5)); this.lay(this.chart, about({centre: v.centre, ppm: this.ppm}, now), clamp(e * 1.5)) }
    return clamp(e * 2.4 - 1.4)
  }
  /** The stage has another size than before: what was seen whole is seen whole again. */
  private refit() {
    const {S} = this.kit, [w, h] = this.stood
    if (w === S.w && h === S.h) return
    this.stood = [S.w, S.h]; const c = this.chart, n = clamp(this.n, first(this.kit, c), c.sizes.length - 1)
    this.go(this.to.centre, true, c.sizes[n].k)
  }
  draw(t: number, dt: number) {
    const {kit, view: v} = this, {S} = kit
    this.refit()
    dt = Math.min(dt, .05); this.step(dt)
    this.cursor = this.dragged ? 'grabbing' : this.hover ? 'pointer' : v.regional ? 'default' : 'grab'
    const rise = kit.calm ? 1 : ease((t - this.born) / .3), k = this.scene() * clamp(rise * 1.6 - .6)
    this.paper.end(clamp(rise * 1.5))
    this.hits = []; this.boards = []
    S.d.globalAlpha = k
    this.head(); this.foot()
    if (v.regional) this.over.draw(t, dt, {hover: this.hover, pick: d => this.enter(d), wheel: e => this.wheel(S.at([e.clientX, e.clientY]), e), goal: this.aim ? this.chosen.country.name : undefined, legs: this.trace.available ? this.legs : []})
    else this.town(t, dt, k)
    this.find(t, dt)
    S.d.globalAlpha = clamp(rise * 1.6 - .6)
    this.leaveSign()
    const age = t - this.tip.at
    if (age < 1.9 && this.tip.text) { const p = type(this.tip.text, kit.ink); S.d.globalAlpha = clamp((1.9 - age) / .3); S.put(p, (S.w - p.width) / 2, S.h - 40); S.d.globalAlpha = 1 }
    S.d.globalAlpha = 1
  }
  /** How much of a name is to be seen. They come up softly when there is room for them. */
  private glow = new Map<string, number>()
  private town(t: number, dt: number, k: number) {
    const {kit, view: v, g} = this, {S} = kit, {d} = S, {ink} = kit, px = (n: number) => Math.round(n * S.m) / S.m, put = (p: Pix, x: number, y: number) => d.drawImage(p, px(x), px(y)), keep = (x: number, w: number, at: number) => at < 0 || at > S.w ? x : clamp(x, 5, S.w - 5 - w)
    if (this.trace.available) for (const l of this.route()) march(d, l.map(q => this.stage(q)), t, 2, [0, S.w, 0, S.h], kit)
    const here = v.layer === hereLevel(g) && v.d.name === districtOf(g, g.w.id).name, order: {y: number, draw: () => void}[] = [], edge = ink.line, tone = kit.tone(), inside = v.layer !== street
    for (const o of this.layout()) {
      const [x, y] = this.stage(o.p), key = o.pin.key, on = key === this.hover, me = this.marked(o)
      if (x < -140 || y < -40 || x > S.w + 140 || y > S.h + 90) continue
      this.hits.push({pin: o.pin, box: [x + o.box[0], x + o.box[1], y + o.box[2], y + o.box[3]], at: [x, y], house: o.house})
      const want = me || on || o.name ? 1 : 0, was = this.glow.get(key) ?? 0, glow = kit.calm ? want : was + (want - was) * Math.min(1, dt * 12)
      this.glow.set(key, glow)
      order.push({y: me ? 9e5 : on ? 9e4 : y, draw: () => {
        const fade = k * this.under(x - 5, x + 5, y - 5, y + 5)
        d.globalAlpha = fade
        if (me) {
          // The chosen one: a pin that drops onto the map, and solid letters over it, unless it is just any point.
          const fall = kit.calm ? 0 : Math.round((1 - spring((t - this.pop) / .42)) * 14), p = flag(tone, edge)
          d.fillStyle = kit.dark && !inside ? '#0b1030' : '#39427c'; d.globalAlpha = fade * .3; d.fillRect(px(x) - 3, px(y) - 1, 7, 2); d.globalAlpha = fade
          put(p, x - 6, y - 16 - fall); if (!o.pin.bare) { const name = kit.name(o.pin.label, tone, 19, 2); put(name, keep(x - name.width / 2, name.width, x), y - 19 - fall - name.height) }
        } else {
          const own = inside ? indoors : ink, small = o.pin.kind !== 'place', lit = kit.dark && !inside ? tone[1] : tone[2]
          if (o.dot) { const s = dot(on ? 7 : 5, on ? lit : small ? '#ffffff' : own.fill!, small && !on ? '#8f9bd0' : own.line); d.globalAlpha = fade * (small && !on ? .75 : 1); put(s, x - (s.width >> 1), y - (s.width >> 1)) }
          const name = on ? type(o.pin.label, {...own, fill: lit}) : o.name, fresh = !o.name && !!name
          if (name && glow > .02) {
            const h = fresh ? 5 : o.up + (on && o.up > 0 ? 1 : 0), X = keep(x + (fresh ? -name.width / 2 : o.side), name.width, x), Y = y - h - name.height + 1
            d.globalAlpha = k * glow * this.under(X, X + name.width, Y + 3, Y + name.height - 2)
            put(name, X, Y)
          }
        }
        d.globalAlpha = k
      }})
    }
    if (here) {
      const a = actual(g), q = v.layer === car ? a.at! : position(a), [x, y] = this.toStage(q), turn = g.w.player.dir * Math.PI / 4 + g.screen.yaw + (v.layer === car ? 0 : g.w.frame.angle)
      order.push({y: y + 1, draw: () => kit.figure(x, y, t, facing(this.chart, turn))})
    }
    order.sort((a, b) => a.y - b.y).forEach(o => o.draw())
    d.globalAlpha = k
  }
  /** Whether a pin on the map is the one that was chosen, or the house it is in. */
  private marked({pin, house}: {pin: Pin, house?: House}) { const {chosen: c, view: v} = this; return this.aim && (pin.key === c.key || v.layer === street && !!house && house.floors.includes(c.layer)) }
  private lines?: {key: string, list: V2[][]}
  /** The way on this map, in its metres. Legs that go on through a door are one line. */
  private route(): V2[][] {
    const v = this.view, key = v.d.name + v.layer, c = this.chart
    if (this.lines?.key === key) return this.lines.list
    const list: V2[][] = [], {legs} = this.trace
    for (let i = 0; i < legs.length; i++) {
      const l = legs[i], ps = l.points?.slice()
      if (!ps?.length || l.layer !== v.layer || l.from !== 'train' && districtFor(l.from)?.name !== v.d.name) continue
      while (continuesOnPlan(legs[i], legs[i + 1])) ps.push(...legs[++i].points!)
      list.push(ps.map(p => onto(c, ...p)))
    }
    this.lines = {key, list}
    return list
  }
  /** Whatever comes under the words in the corners fades out, and so does what hangs over the edge. */
  private under(l: number, r: number, t: number, b: number) { const {S} = this.kit; return 1 - clamp(Math.max(0, -l, r - S.w, -t, b - S.h, ...this.boards.map(q => Math.min(r + 4 - q[0], q[1] + 4 - l, b + 2 - q[2], q[3] + 2 - t))) / 8) }
  private laid?: {key: string, list: Spot[]}
  /** Which names there is room for, and how high each of them stands over its place. */
  layout(): Spot[] {
    const {view: v, g, kit} = this, {S} = kit, k = this.to.ppm, open = this.n - first(kit, this.chart), key = [v.d.name, v.layer, k.toFixed(2), this.chosen.key, this.aim, furnishing(g), g.w.id, kit.who, kit.mode, S.w, S.h].join()
    if (this.laid?.key === key) return this.laid.list
    const flatly = v.layer !== street, own = flatly ? [] : houses.filter(h => h.town === v.d.name), pins = (v.layer === car ? cabinPins(g) : localPins(g, v.d)).filter(p => p.layer === v.layer), houseFor = (p: Pin) => own.find(h => p.kind === 'place' && (h.name === p.label || h.at === p.target.id))
    // A house whose name is not that of the street before it gets a pin of its own.
    for (const h of own) if (!pins.some(p => p.kind === 'place' && p.label === h.name)) pins.push({...pinFor(g, h.at), label: h.name, layer: street, mark: position({id: h.door ?? h.at}, g)})
    if (this.chosen.country.name === v.d.name && this.chosen.layer === v.layer && !pins.some(p => p.key === this.chosen.key)) pins.push(this.chosen)
    let me: Spot | undefined
    const list: Spot[] = [], taken: Rect[] = [], free = (b: Rect) => !taken.some(q => b[0] < q[1] + 4 && b[1] > q[0] - 4 && b[2] < q[3] + 2 && b[3] > q[2] - 2), cell = ([x, y]: V2): P2 => [x * k, y * k]
    const weight = (p: Pin) => (this.marked({pin: p, house: houseFor(p)}) ? 9000 : 0) + p.rank + (houseFor(p) ? 25 : 0) + (p.kind === 'place' ? 60 : 0)
    pins.sort((a, b) => weight(b) - weight(a))
    const here = v.layer === hereLevel(g) && v.d.name === districtOf(g, g.w.id).name, a = actual(g), feet = here ? onto(this.chart, ...(v.layer === car ? a.at! : position(a))) : undefined
    if (feet) { const [x, y] = cell(feet); taken.push([x - 13, x + 13, y - 36, y + 4]) }
    for (const pin of pins) {
      const place = pin.kind === 'place', house = houseFor(pin), aimed = this.marked({pin, house})
      // From afar only places. Shops come up close by, and small things only indoors.
      if (!aimed && !place && (flatly ? pin.kind !== 'spot' && pin.kind !== 'stair' : k < 6 || pin.kind !== 'shop')) continue
      const p = onto(this.chart, ...pin.mark), [x, y] = cell(p)
      if (!aimed && list.some(o => { const [a, b] = cell(o.p); return Math.hypot(a - x, b - y) < 7 })) continue
      const own = place && here && pin.target.id === g.w.id && !aimed
      list.push({pin, p: own ? feet! : p, house, dot: !(flatly && place), up: 0, side: 0, box: [-7, 7, -7, 7]})
      if (own) me = list[list.length - 1]
    }
    let left = flatly ? 99 : open < 1 ? S.tall ? 7 : 10 : open < 2 ? 16 : 99
    // A name must not lie on another one.
    if (me) { list.splice(list.indexOf(me), 1); list.unshift(me) }
    for (const o of list) {
      const [x, y] = cell(o.p), place = o.pin.kind === 'place'
      if (this.marked(o)) { const w = o.pin.bare ? 7 : kit.name(o.pin.label, kit.tone(), 19, 2).width / 2, up = o.pin.bare ? 17 : 45; o.box = [-w, w, -up - 1, 5]; taken.push([x - w, x + w, y - up, y + 2]); continue }
      if (!place || left <= 0) continue
      const name = type(o.pin.label, flatly ? indoors : kit.ink), w = name.width, h = name.height - 3
      // Whoever leads stands on the place they are at: its name goes under their feet.
      if (o === me) { o.name = name; o.up = -5 - h; o.side = -w / 2; o.dot = false; taken.push([x - w / 2, x + w / 2, y + 4, y + 6 + h]); left--; continue }
      for (const [up, side] of flatly ? [[-h / 2, -w / 2], [4, -w / 2], [-h - 4, -w / 2], [16, -w / 2]] : [[4, -w / 2], [-6 - h, -w / 2], [-h / 2, 6], [-h / 2, -6 - w], [4, -6], [4, 6 - w], [-6 - h, -6], [-6 - h, 6 - w]]) {
        const b: Rect = [x + side, x + side + w, y - up - h, y - up]
        if (!free(b)) continue
        o.name = name; o.up = up; o.side = Math.round(side); o.box = [Math.min(-6, side), Math.max(6, side + w), -Math.max(6, up + h), 6]; taken.push(b); left--
        break
      }
    }
    this.laid = {key, list}
    return list
  }

  // ——— The four corners: where this is, a way to find something, what was chosen, and the way back. Nothing else.
  /** A word that can be clicked. */
  private word(id: string, x: number, y: number, text: string, act: () => void, on = false, up = false) {
    const {kit} = this, {S, hands} = kit, {lit} = kit, c = hands.over === id || on ? lit : kit.ink.fill!, p = type(text, {...kit.ink, fill: c})
    if (up) { S.put(edged('left', c, kit.ink.line), x, y + 2); x += 9 }
    S.put(p, x, y); if (on) { S.rect(x, y + p.height, p.width, 3, kit.ink.line); S.rect(x + 1, y + p.height, p.width - 2, 2, lit) }
    hands.add(id, x - (up ? 14 : 5), y - 4, p.width + (up ? 19 : 10), 22, {label: text, map: id, pressed: on || undefined, act, wheel: e => this.wheel([0, 0], e)})
    return p.width + (up ? 9 : 0)
  }
  private head() {
    const {kit, view: v} = this, {S} = kit, h = v.regional ? undefined : houseOf(v.layer), title = kit.name(v.regional ? '沿线全图' : h?.name ?? (v.layer === street ? districtNames[v.d.name] : v.layer), kit.tone(), 27, 3)
    S.put(title, 16, 14)
    let x = 17, y = 14 + title.height + 7
    if (!v.regional) {
      const inTown = v.layer === street || !v.d.town
      x += this.word('world', x, y, inTown ? '沿线全图' : districtNames[v.d.name], () => { kit.foley.play('go'); this.out() }, false, true)
      if (h && h.floors.length > 1) h.floors.forEach((f, i) => { x += 14; x += this.word('floor-' + i, x, y, h.word[i], () => { if (f !== v.layer) { kit.foley.play('go'); this.setLayer(f) } }, f === v.layer) })
      y += 18
    }
    this.boards.push([0, Math.max(20 + title.width, x + 6), 0, y])
  }
  /** One small line about the way there, and beside the way back the key that goes there at once. The name of the place stands at its pin. */
  private foot() {
    const {kit, g, chosen: p, view: v} = this, {S, hands} = kit
    if (!this.aim) return
    const {tall} = S, seen = !v.regional && v.d.name === p.country.name && v.layer === p.layer, text = type((seen ? '' : (p.bare ? kit.atlas[p.target.id].title : p.label) + '　') + (this.trace.available ? this.summary : '现在走不过去'), kit.ink), y = S.h - (tall ? 62 : 30)
    S.put(text, 16, y)
    let x = 16 + text.width + 12
    const h = !v.regional && v.layer === street ? houses.find(h => h.floors.includes(p.layer) || h.town === p.country.name && h.name === p.label) : undefined
    if (h && h.town === v.d.name) x += this.word('inside', x, y, '看里面', () => this.look(h)) + 12
    x += this.word('cancel', x, y, '取消', () => { kit.foley.play('go'); g.cancelNavigation(); this.chosen = currentPin(g); this.sync(); this.trace = empty(); this.legs = []; this.lines = undefined; this.picked = false })
    this.boards.push([0, x + 6, y - 4, S.h])
    if (!this.trace.available) return
    const act = kit.act('F', '快速旅行', hands.down === 'go'), X = tall ? 14 : S.w - 14 - kit.act('Esc', '返回').width - 12 - act.width, Y = S.h - 36
    S.put(act, X, Y - (hands.over === 'go' ? 1 : 0)); hands.add('go', X - 4, Y - 6, act.width + 8, 42, {label: '快速旅行', cmd: 'go'}); this.boards.push([X - 6, X + act.width + 6, Y - 6, S.h])
  }
  private leaveSign() { back(this.kit); const {S} = this.kit; this.boards.push(S.tall ? [S.w - 44, S.w, 0, 40] : [S.w - 90, S.w, S.h - 42, S.h]) }
  /** How far it is on foot, and how often one changes. */
  get summary() {
    const {legs} = this.trace, rails = legs.filter(l => l.mode === 'rail').length, total = legs.reduce((s, q) => s + (q.length ?? 0), 0)
    // Each ticket includes its intermediate changes. Reboarding for a second ticket is also a change, even on a trip already in progress.
    const changes = legs.reduce((n, q) => q.mode === 'rail' && isPlatform(q.from) && isPlatform(q.to) ? n + ride(q.from, q.to).via.length : n, Math.max(0, rails - 1))
    return '步行约 ' + dist(total) + (rails ? '　换乘 ' + changes + ' 次' : '')
  }
  /** One line to type in, and under it whatever goes by that name. Until it is wanted, only its glass is there. */
  private find(t: number, dt: number) {
    const {kit, results} = this, {S, hands} = kit, {dark} = kit, W = !this.finding ? 24 : S.tall ? S.w - 58 : 210, x = S.w - (S.tall ? 44 : 14) - W, y = 13, sheet = dark ? '#1f2860' : '#ffffff', ink = dark ? '#fffdf4' : '#39427c', pale = dark ? '#9aa5e0' : '#8089b8'
    const H = this.finding ? Math.min(S.h - 80, 34 + Math.max(1, results.length) * 19) : 24
    this.box = [x, x + W, y, y + H]; this.boards.push(this.box)
    S.d.save(); if (!this.finding) S.d.globalAlpha *= hands.over === 'find' ? 1 : .8
    S.put(plate(W, H, {fill: sheet, r: 6}), x, y); S.d.restore(); S.put(flat('glass', ink), x + 7, y + 7)
    this.field.draw(x + 25, y + 5, this.finding ? W - 34 : 0, t, {text: ink, hint: pale})
    if (!this.finding) { hands.add('find', x, y, W, H, {label: '搜索地点', map: 'find', act: () => { kit.foley.play('open'); this.field.input.focus() }}); return }
    const top = y + 28, end = y + H - 5
    this.window = end - top
    if (!results.length) { S.write('没有找到', x + 9, top + 2, {fill: pale}); return }
    this.finds.view(S, x + 4, top, W - 8, end - top, results.length * 19, dt, (y0, from, to) => {
      for (let i = Math.floor(from / 19); i < Math.min(results.length, Math.ceil(to / 19)); i++) {
        const r = results[i], Y = y0 + i * 19, on = i === this.at, town = type(districtNames[r.country.name], {fill: pale})
        if (on) S.put(plate(W - 12, 18, {fill: dark ? '#34408a' : '#dfe8fa', r: 4}), x + 4, Y)
        S.within(x, Math.max(Y, top), W - 18 - town.width, 19, () => S.write(r.label, x + 10, Y + 2, {fill: ink})); S.put(town, x + W - 14 - town.width, Y + 2)
        const a = Math.max(Y, top), b = Math.min(Y + 19, end)
        if (b - a > 5) hands.add('item-' + i, x + 4, a, W - 12, b - a, {label: r.label + '，' + r.sub, map: 'item-' + i, enter: () => { this.at = i }, act: () => this.choose(i), wheel: e => this.finds.wheel(e), drag: (_x, dy) => this.finds.by(-dy)})
      }
    })
  }
}
