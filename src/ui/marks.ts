// Signs out in the scene: a small arrow over every way out and a glint on whatever can be looked at.
// The nearest door says where it leads. One name at a time, so the street stays a street.
import type {End} from '../world/seam'
import type {Hot, Place} from '../world/types'
import {atlas} from '../world/stops'
import {clamp, smoothstep, type V2} from '../engine/math'
import {el, line, type Kit} from './kit'
import {art} from './icons'
import {pen, sheet, TALK, type, type Pix} from './pix'

export type Box = [number, number, number, number]
interface Sign { spot: Hot, exit?: End, el: HTMLElement, door: boolean, label: string, hw: number, hh: number, worn: string }
const short: Partial<Record<Place, string>> = {
  home: '出门', room: '和室', upperhall: '走廊', living: '客厅', genkan: '玄关', closet: '壁橱', upstairs: '楼梯', stage: '舞台', bar: '吧台', backstage: '后台', studio: '排练室',
  flight: '楼梯', foyer: '换鞋处', hall: '走廊', school: '教室', rooftop: '天台', clinic: '保健室',
}
/** Ways that stand open all the time have nothing to press, but they are still signposted. */
const open = ['flight', 'south', 'firstFlight', 'secondFlight', 'floor', 'corner', 'pavillion']

/** Show a drawing in an element, `u` CSS pixels per cell. */
export function wear(e: HTMLElement, p: Pix, u: number) {
  const m = Math.max(1, Math.ceil(u * (devicePixelRatio || 1) - .01)), c = e.firstElementChild instanceof HTMLCanvasElement ? e.firstElementChild : document.createElement('canvas'), d = c.getContext('2d')!
  c.width = p.width * m; c.height = p.height * m
  d.imageSmoothingEnabled = false; d.drawImage(p, 0, 0, c.width, c.height)
  c.style.cssText = `display:block;width:${p.width * u}px;height:${p.height * u}px`
  if (!c.parentNode) e.replaceChildren(c)
}

export class Marks {
  readonly root: HTMLElement
  private signs = new Map<Hot, Sign>()
  private list: Sign[] = []
  private ways = new WeakMap<End, Hot>()
  private world?: Kit['w']
  private named?: Sign
  constructor(private kit: Kit) {
    this.root = el('<div id="marks"></div>')
    kit.root.prepend(this.root)
    this.ask = el('<button class="ask" data-cmd="next" hidden></button>')
    this.root.after(this.ask)
  }
  // ——— What E would do, beside the thing itself and written like the signs. A finger can press it.
  private readonly ask: HTMLElement
  private asked = {key: '', at: 0, w: 0, h: 0, side: 0, aside: 0}
  hint(t: number, on: boolean) {
    const {kit, ask, asked} = this, p = on ? kit.prompt : undefined
    const fresh = ask.hidden
    if (fresh && p) asked.at = t
    ask.hidden = !p
    if (!p) return
    const {S, touch} = kit, u = S.unit(TALK), down = !touch && Math.floor(t * 2) % 3 === 2, key = p.label + down + u + touch
    if (key !== asked.key) {
      const cap = touch ? art('tip') : kit.cap('E', down), label = type(p.label, line), c = sheet(cap.width + 3 + label.width, 22), d = pen(c)
      d.drawImage(cap, 0, touch ? 7 : 0); d.drawImage(label, cap.width + 3, 2)
      wear(ask, c, u); ask.setAttribute('aria-label', p.label)
      Object.assign(asked, {key, w: c.width * u, h: c.height * u})
    }
    const x = p.at[0] - asked.w / 2, y = clamp(p.at[1] - asked.h - 8 * u, 8, innerHeight - asked.h - 8)
    // It never covers whoever leads: it steps aside, to the nearer side, and stays on that side.
    const a = kit.w.player, s = kit.game.screen, [hx, hy] = s.project(a.x, a.pos.y + 1.46, a.z), tall = Math.max(40, s.project(a.x, a.pos.y, a.z)[1] - hy), half = tall * .32
    const level = Math.min(1, Math.max(0, Math.min(y + asked.h - hy, hy + tall * .94 - y)) / (6 * u)), left = x + asked.w - hx + half + 4 * u, right = hx + half + 4 * u - x
    if (fresh || !asked.side) asked.side = left < right ? -1 : 1
    else if (Math.min(left, right) < .6 * (asked.side < 0 ? left : right)) asked.side = -asked.side
    const aside = p.kind === 'box' || left <= 0 || right <= 0 ? 0 : level * (asked.side < 0 ? -left : right)
    asked.aside = fresh ? aside : asked.aside + (aside - asked.aside) * (1 - Math.exp(-kit.dt * 14))
    ask.style.opacity = String(clamp((t - asked.at) / .14, 0, 1))
    ask.style.transform = `translate(${clamp(x + asked.aside, 8, innerWidth - asked.w - 8).toFixed(1)}px,${y.toFixed(1)}px)`
  }
  private label(h: Hot): string {
    const {w} = this.kit
    if (h.kind !== 'door') return ''
    if (w.city) return w.id === 'home' && h.id === 'gate/porch' ? '回家' : ''
    const end = w.exits.find(e => e.handle === h || this.ways.get(e) === h)
    if (end?.id === 'front' || end?.id === 'rear') return (w.id === 'hall' ? '教室' : '走廊') + (end.id === 'front' ? '前门' : '后门')
    if (end?.id === 'flight' && w.id === 'genkan' || end?.id === 'firstFlight' && w.id === 'foyer') return '上楼'
    if (end?.id === 'south' && w.id === 'upperhall' || end?.id === 'secondFlight' && w.id === 'hall') return '下楼'
    const to = h.to ?? end?.mate.world.id
    return ((to && (short[to] ?? atlas[to]?.title)) || h.title).slice(0, 5)
  }
  private sync() {
    const {w} = this.kit, spots = w.spots.slice()
    if (!w.city) for (const e of w.exits) {
      if (!e.passage.permanent || !open.includes(e.id)) continue
      let way = this.ways.get(e)
      if (!way) this.ways.set(e, way = {kind: 'door', id: 'way/' + e.id, x: e.x, z: e.z, h: .48, r: 0, title: '', to: e.mate.world.id})
      spots.push(way)
    }
    if (this.world === w && this.list.length === spots.length && this.list.every((s, i) => s.spot === spots[i])) return
    if (this.world !== w) this.clear()
    this.world = w
    const live = new Set(spots)
    for (const [spot, s] of this.signs) if (!live.has(spot)) { s.el.remove(); this.signs.delete(spot) }
    this.list = spots.map(spot => {
      let s = this.signs.get(spot)
      if (!s) {
        const door = spot.kind === 'door', label = this.label(spot), exit = door ? w.exits.find(e => e.handle === spot || this.ways.get(e) === spot) : undefined
        const e = document.createElement(exit ? 'button' : 'i')
        if (exit) {
          e.setAttribute('aria-label', '走向' + (label || spot.title)); e.dataset.passage = exit.id
          e.addEventListener('click', ev => { ev.stopPropagation(); e.blur(); this.kit.game.walkThrough(exit) })
        }
        e.className = door ? 'door' : 'glint'; e.hidden = true
        e.style.animationDelay = -this.signs.size * .37 + 's'
        this.root.append(e)
        this.signs.set(spot, s = {spot, exit, el: e, door, label, hw: 9, hh: 9, worn: ''})
      }
      return s
    })
  }
  /** Everything out there belongs to a place that is gone. */
  clear() { for (const s of this.signs.values()) s.el.remove(); this.signs.clear(); this.list = []; this.world = undefined; this.named = undefined }
  /** A door: its name in small letters with nothing behind them, over an arrow that never moves when the name comes and goes. */
  private sign(label: string): Pix {
    const t = type(label || '门', line), w = label ? t.width : 9, c = sheet(w, t.height + 7), d = pen(c)
    if (label) d.drawImage(t, 0, 0)
    d.drawImage(art('tip'), Math.round(w / 2 - 4.5), t.height + 1)
    return c
  }
  private wear(s: Sign, label: string, u: number) {
    const id = (s.door ? label : 'glint') + '/' + u
    if (s.worn === id) return
    s.worn = id
    const p = s.door ? this.sign(label) : art('star')
    wear(s.el, p, u); s.hw = p.width * u / 2 + 2; s.hh = p.height * u / 2 + 2
  }
  /** `boxes` are what the signs have to keep clear of, in CSS pixels, and `u` the size of a cell out in the scene. */
  step(show: boolean, boxes: readonly Box[], u: number) {
    const g = this.kit.game
    this.root.hidden = !show
    if (!show) return
    this.sync()
    const {screen: s, w} = g, light = s.markerExposure(w), op = light === 1 ? '' : light.toFixed(3)
    if (this.root.style.opacity !== op) this.root.style.opacity = op
    this.root.inert = light < .1
    const a = w.player, doors = this.list.filter(k => k.door), far = (k: Sign) => Math.hypot(a.x - k.spot.x, a.z - k.spot.z) - (k === this.named ? .7 : 0)
    this.named = this.kit.prompt ? undefined : doors.filter(k => !k.el.hidden && k.exit).sort((p, q) => far(p) - far(q))[0]
    for (const k of this.list) this.wear(k, k === this.named ? k.label : '', u)
    this.place(doors, boxes)
  }
  /** Where each sign belongs on the picture: over its door, at the edge if the door is out of sight, never on the walker's face and never on another sign. */
  private place(doors: Sign[], boxes: readonly Box[]) {
    const g = this.kit.game, {w, screen: s} = g, a = w.player, vw = innerWidth, vh = innerHeight
    const [hx, hy] = s.project(a.x, a.pos.y + (g.boxShown ? .92 : 1.46), a.z), [fx, fy] = s.project(a.x, a.pos.y, a.z)
    const tall = Math.max(40, fy - hy), cx = (hx + fx) * .5, cy = hy + tall * .54, bx = Math.max(30, tall * .36), by = Math.max(38, tall * .54)
    const m = s.cam.matrixWorld.elements, eye = s.cam.position, near = s.cam.near, placed: Box[] = []
    const edge = (vx: number, vy: number, ex: number, ey: number): V2 => {
      const k = Math.min(Math.abs(vx) > 1e-4 ? (vw * .5 - ex) / Math.abs(vx) : Infinity, Math.abs(vy) > 1e-4 ? (vh * .5 - ey) / Math.abs(vy) : Infinity)
      return [vw * .5 + vx * k, vh * .5 + vy * k]
    }
    for (const k of doors) {
      const h = k.spot, d = Math.hypot(a.x - h.x, a.z - h.z), guide = k.exit && d <= (w.city ? 4.8 : w.id === 'hall' ? 10 : 13)
      let show = !h.suppressed && !g.boxShown && (!!guide || h.r > 0 && h !== g.near)
      if (show) {
        // The moving stile sits directly under the centre of the exit. Its sign hangs above the frame even during a long stop.
        const mark = k.exit?.passage.domestic ? k.exit.id === 'porch' ? 2.634 : 2.946 : 1.12, wy = (k.exit?.level ?? w.height(h.x, h.z)) + (h.h ?? mark)
        const dx = h.x - eye.x, dy = wy - eye.y, dz = h.z - eye.z, {hw, hh} = k, ex = hw + 12, ey = hh + 12
        let x = 0, y = 0
        if (-dx * m[8] - dy * m[9] - dz * m[10] <= near) {
          // A doorway behind the lens is pinned to the side it lies on.
          if (w.city) show = false
          else {
            const right = dx * m[0] + dy * m[1] + dz * m[2], up = dx * m[4] + dy * m[5] + dz * m[6], n = Math.hypot(right, up)
            ;[x, y] = n < .001 ? edge(0, 1, ex, ey) : edge(right / n, -up / n, ex, ey)
          }
        } else {
          ;[x, y] = s.project(h.x, wy, h.z)
          if (x < -hw * 1.5 || x > vw + hw * 1.5 || y < -hh * 1.5 || y > vh + hh * 1.5) { if (w.city) show = false; else [x, y] = edge(x - vw * .5, y - vh * .5, ex, ey) }
        }
        if (show) {
          x = clamp(x, ex, vw - ex); y = clamp(y, ey, vh - ey)
          // Keep clear of the walker. A crossed doorway stays above the opening on both sides: pushed away
          // at zero distance it would swap left and right across the face with each tiny reversal on the sill.
          const rx = bx + hw + 8, ry = by + hh + 8
          if (k.exit) {
            const gap = k.exit.distance(a.x, a.z)
            if (gap < 1.17) { const q = clamp((1.17 - gap) / .86, 0, 1); y = Math.min(y, y + (cy - ry - 6 - y) * q * q * (3 - 2 * q)) }
            k.el.classList.toggle('onSill', k.exit.passage.passable && gap < .61)
          }
          const nx = (x - cx) / rx, ny = (y - cy) / ry, n = Math.hypot(nx, ny)
          if (n < 1) {
            if (n > .001) { x = cx + nx / n * rx; y = cy + ny / n * ry } else { x = cx; y = cy - ry }
            x = clamp(x, ex, vw - ex); y = clamp(y, ey, vh - ey)
          }
          // … of the corners of the picture …
          const px = hw + 10, py = hh + 10
          for (let pass = 0; pass < 2; pass++) {
            let moved = false
            for (const b of boxes) {
              const l = b[0] - px, t = b[1] - py, r = b[2] + px, q = b[3] + py
              if (x <= l || x >= r || y <= t || y >= q) continue
              let best = Infinity, u = x, v = y
              for (const [p, o] of [[l, y], [r, y], [x, t], [x, q]]) {
                if (p < ex || p > vw - ex || o < ey || o > vh - ey) continue
                let cost = Math.hypot(p - x, o - y)
                for (const c of boxes) if (c !== b && p > c[0] - px && p < c[2] + px && o > c[1] - py && o < c[3] + py) cost += 1000
                if (((p - cx) / rx) ** 2 + ((o - cy) / ry) ** 2 < 1) cost += 600
                if (cost < best) { best = cost; u = p; v = o }
              }
              if (best < Infinity) { x = u; y = v; moved = true }
            }
            if (!moved) break
          }
          // … and of each other.
          for (const [ox, oy, ow, oh] of placed) {
            const mx = hw + ow + 6, my = hh + oh + 6
            if (Math.abs(x - ox) >= mx || Math.abs(y - oy) >= my) continue
            const v = y >= oy ? oy + my : oy - my
            if (v >= ey && v <= vh - ey) y = v; else x = clamp(x >= ox ? ox + mx : ox - mx, ex, vw - ex)
          }
          placed.push([x, y, hw, hh])
          k.el.style.transform = `translate(${Math.round(clamp(x, ex, vw - ex))}px,${Math.round(clamp(y, ey, vh - ey))}px)`
        }
      }
      k.el.hidden = !show
    }
    // Only ways out are signposts. A glint stays on the thing itself, and gives way rather than sliding onto another.
    for (const {el: e, spot: h, door} of this.list) {
      if (door || h.kind === 'talk') { if (!door) e.hidden = true; continue }
      const d = Math.hypot(a.x - h.x, a.z - h.z), height = w.spotHeight(h)
      if (h.suppressed || g.boxShown || w.band || h.r <= 0 || d >= 3.6 || d <= 1.21 || (h.x - eye.x) * m[8] + (height - eye.y) * m[9] + (h.z - eye.z) * m[10] >= -near) { e.hidden = true; continue }
      const [x, y] = s.project(h.x, height, h.z)
      let clear = Math.min(x, y, vw - x, vh - y)
      if (clear <= 0) { e.hidden = true; continue }
      for (const [l, t, r, b] of boxes) clear = Math.min(clear, Math.max(l - x, x - r, t - y, y - b))
      for (const [u, v, hw, hh] of placed) clear = Math.min(clear, Math.max(Math.abs(x - u) - hw, Math.abs(y - v) - hh))
      const away = Math.hypot((x - cx) / bx, (y - cy) / by), near1 = smoothstep(d, 1.21, 1.57) * (1 - smoothstep(d, 3.12, 3.6))
      e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
      e.style.opacity = (h === g.near ? 0 : near1 * smoothstep(away, 1, 1.35) * smoothstep(clear, 5, 22)).toFixed(2)
      e.hidden = false
    }
  }
}
