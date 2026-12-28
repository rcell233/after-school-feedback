// What every page of the interface may read from, or ask of, the running game, and the few drawings they all share.
import type {Game} from '../world/game'
import type {Hot, Mode, Place} from '../world/types'
import {atlas, modesText, times} from '../world/stops'
import {accent, names} from '../world/actors'
import {sheetKey} from '../engine/castLayout'
import {Foley} from './foley'
import {Hands, type Grip} from './hands'
import {legible, table} from './mapInk'
import {bake, bits, chunk, flow, pal, pen, plate, ramp, sheet, slab, Stage, tones, type, type Face, type Pix} from './pix'

export type P2 = [number, number]
export type Tone = readonly [string, string, string, string]

/** One page: whatever fills the picture while the game has a panel of that name open. */
export interface Page {
  /** Cells in the height of the picture while it is up. */
  rows?: number
  /** Draw it. Called once a frame. */
  draw(t: number, dt: number): void
  /** Things of its own in the scene, between the camera's step and the picture. */
  stand?(t: number, dt: number): void
  /** Return true to keep the key away from the game. */
  key?(e: KeyboardEvent): boolean
  /** The game has something new for the same page. */
  again?(): void
  leave?(): void
  /** The shape of the mouse over what no button covers. */
  cursor?: string
  /** The mouse or a finger over what no button covers. Positions are in cells. */
  down?(at: P2, e: PointerEvent): void
  move?(at: P2, e: PointerEvent): void
  up?(at: P2, e: PointerEvent): void
  wheel?(at: P2, e: WheelEvent): void
}

/** What the band call each other. Nobody calls Kita by her first name. */
export const short = ['一里', '虹夏', '凉', '喜多']
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3)
/** From nothing a little past the mark, and back. */
export const spring = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-7 * t) * Math.cos(10 * t)
/** An element from its markup. */
export const el = <E extends HTMLElement = HTMLElement>(html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as E }
export const two = (n: number) => String(n).padStart(2, '0')

/** Ink round the letters, for words that stand on the picture itself. */
export const line: Face = {line: pal.ink, fat: 1}
export const inked: Face = {fill: pal.ink}
/** The brass of this town: arrows, notices, key caps. */
export const brass: Tone = [pal.butter, pal.lemon, '#c77621', '#7c4318']
export const paper: Tone = ['#ffffff', pal.cream, pal.lilac, pal.slate]
export const signal: Tone = ['#ff9b9b', '#f34c58', '#c32c46', '#7e1f42']
export const leaf: Tone = ['#c9f2a0', '#6fc04a', '#3f8a45', '#235238']

export class Kit {
  readonly atlas = atlas
  readonly names = names
  readonly accent = accent
  readonly times = times
  readonly modesText = modesText
  readonly S: Stage
  readonly hands: Hands
  readonly foley: Foley
  /** The clock of the interface. It also runs while the game stands still behind a page. */
  now = 0
  dt = .016
  /** The place name shown to players. It settles a moment after a doorway. */
  here: Place = 'stage'
  constructor(readonly game: Game, readonly root: HTMLElement, hands: HTMLElement) {
    this.S = new Stage(root)
    this.foley = new Foley(game)
    this.hands = new Hands(hands, this.S, () => this.foley.play('move'))
    addEventListener('pointerdown', e => { if (e.pointerType !== 'pen') this.touch = e.pointerType === 'touch' }, true)
    addEventListener('keydown', e => { if (e.code && !(e.target instanceof HTMLInputElement)) this.touch = false }, true)
  }

  get w() { return this.game.w }
  get who() { return this.game.w.player.who }
  get mode(): Mode { return this.game.w.mode }
  get dark() { return this.mode === 'night' }
  /** White words on the road: a soft edge, no ink. */
  get chalk(): Face & {line: string} { return this.dark ? {fill: pal.cream, line: '#23264a', fat: 1} : {fill: pal.cream, line: '#4a4f79', fat: 1} }
  /** Dark words on a pale sky, white ones at night: for whatever is written on a map. */
  get ink(): Face & {line: string} { return this.dark ? {fill: pal.cream, line: '#1b2356', fat: 1} : {fill: '#39427c', line: '#ffffff', fat: 1} }
  /** Whoever leads, as a small figure standing on a map with their feet at that point. */
  figure(x: number, y: number, t: number, dir = 0) {
    const {S} = this, d = S.d, a = d.globalAlpha
    x = Math.round(x); y = Math.round(y)
    d.globalAlpha = a * (this.dark ? .5 : .28); d.fillStyle = this.dark ? '#050824' : '#2f3f86'
    d.fillRect(x - 6, y - 2, 13, 4); d.fillRect(x - 8, y - 1, 17, 2); d.globalAlpha = a
    S.put(this.idle(this.who, t, dir), x - 24, y - 44)
  }
  /** Played with fingers. The device says so at first, after that whatever was used last. */
  touch = matchMedia('(pointer: coarse)').matches
  get calm() { return this.game.reduced }
  /** Light, body, shade and depth of whoever leads, or of anyone else. */
  tone(who = this.who): Tone { return ramp[who] ?? tones('#' + (accent[who] ?? 'fffdf4')) }
  private read = new Map<string, string>()
  private readable(id: string, way: readonly string[], least: number) { id += this.mode; let c = this.read.get(id); if (!c) this.read.set(id, c = legible(way, table[this.mode], least)); return c }
  /** On a plain page: what is chosen or pointed at, in the colour of whoever leads. */
  get lit() { const c = this.tone(); return this.readable('lit' + this.who, this.dark ? [c[1], c[0], pal.cream] : [c[2], c[3], pal.ink], 4.6) }
  /** And what stays in the background. */
  get soft() { return this.readable('soft', this.dark ? ['#a3adde', pal.cream] : ['#6c76ad', '#39427c'], 4) }
  private hues = new Map<string, Tone>()
  hue(hex: string): Tone { let c = this.hues.get(hex); if (!c) this.hues.set(hex, c = tones(hex)); return c }

  // Sprites: 16 × 24 cells of 48 px, idle poses in the first four columns.
  key(who = this.who) { return sheetKey(who, this.game.w.actors.find(a => a.who === who)?.costume ?? '') }
  private cells = new Map<string, Pix>()
  sprite(key: string, col = 0, row = 0) {
    const id = key + '/' + col + '/' + row
    let c = this.cells.get(id)
    if (!c) {
      if (this.cells.size > 240) this.cells.clear()
      c = sheet(48, 48)
      pen(c).drawImage(this.game.assets.get('cast' + key).image as HTMLImageElement, col * 48, row * 48, 48, 48, 0, 0, 48, 48)
      this.cells.set(id, c)
    }
    return c
  }
  /** Someone standing about, breathing and blinking in their own time. */
  idle(who: number, t: number, dir = 0) {
    const n = t * 2.4 + who * 1.37
    return this.sprite(this.key(who), Math.floor(n) % 9 === 8 && !dir ? 2 : Math.floor(t * 2 + who * .4) % 2, (who < 4 ? 8 : 0) + dir)
  }

  project(x: number, y: number, z: number): P2 { return this.game.screen.project(x, y, z) as P2 }
  spotAt(h: Hot): P2 { return this.project(h.x, this.w.spotHeight(h), h.z) }
  /** The object, door or friend that E would act on. */
  get prompt() {
    const g = this.game, h = g.near, a = g.w.player
    if (g.panel !== 'free' || g.busy) return
    if (g.boxShown) return {label: '离开纸箱', at: this.project(a.x, a.pos.y + .92, a.z), kind: 'box', id: 'box'}
    if (!h) return
    const label = h.kind === 'talk' ? '和' + (short[h.who ?? 0] ?? names[h.who ?? 0]) + '说话' : h.title
    return {label, at: h.id === 'trip' ? this.project(a.x, a.pos.y + 1.5, a.z) : this.spotAt(h), kind: h.kind, id: h.id + h.title}
  }

  // ——— Drawings used on more than one page. All of them are blocks that lie or stand on the grid: a lit face, a coloured flank, ink around.
  /** A key cap. */
  cap(k: string, down = false, c: Tone = ramp[1]): Pix {
    const t = type(k, inked), w = Math.max(17, t.width + 9), s = sheet(w, 22), d = pen(s)
    d.drawImage(slab(w, 17, {fill: c[1], hi: c[0], side: c[2], deep: down ? 2 : 4}), 0, down ? 2 : 0)
    d.drawImage(t, Math.round((w - t.width) / 2), down ? 4 : 2)
    return s
  }
  /** A key and what it does, on one plate. */
  act(k: string, label: string, down = false): Pix {
    if (this.touch) {
      // Fingers have no keys: only the plate is left, and it is a button.
      const t = type(label, inked), w = t.width + 18, c = sheet(w, 25), d = pen(c)
      d.drawImage(slab(w, 20, {fill: pal.cream, hi: '#ffffff', side: pal.lilac, deep: down ? 2 : 4, r: 3}), 0, down ? 2 : 0); d.drawImage(t, 9, down ? 5 : 3)
      return c
    }
    const a = this.cap(k, down), t = type(label, inked), w = a.width + t.width + 14, c = sheet(w, 25), d = pen(c)
    d.drawImage(slab(w - 6, 18, {fill: pal.cream, hi: '#ffffff', side: pal.lilac, deep: 3, r: 3}), 6, 2)
    d.drawImage(a, 0, 1); d.drawImage(t, a.width + 5, 4)
    return c
  }
  /** Large letters with a flank in someone's colour. */
  name(text: string, c: Tone, size = 23, deep = 3): Pix { return chunk(text, {face: 'KuaiLe', size, gap: 1, fill: pal.cream, side: c[1], deep, fat: 1}) }
  /** A button: a block that comes up under the mouse and sinks when it is pressed. Returns its width. */
  press(id: string, x: number, y: number, o: Omit<Grip, 'label'> & {text?: string, icon?: Pix, key?: string, w?: number, h?: number, c?: Tone, on?: boolean, label?: string, face?: Face, left?: boolean}) {
    const {S, hands} = this, c = o.c ?? paper, h = o.h ?? 20, t = o.text ? type(o.text, o.face ?? inked) : undefined
    const wide = (t?.width ?? 0) + (o.icon ? o.icon.width + (t ? 4 : 0) : 0), w = Math.round(o.w ?? wide + 14), over = hands.over === id && !o.off, down = hands.down === id || !!o.on
    const lift = down ? 2 : over ? -1 : 0, deep = down ? 2 : over ? 5 : 4
    S.put(slab(w, h, {fill: over && !down ? c[0] : c[1], hi: c[0], side: c[2], deep, r: 3}), x, y + lift)
    let u = x + (o.left ? 7 : Math.round((w - wide) / 2))
    if (o.icon) { S.put(o.icon, u, y + lift + Math.round((h - o.icon.height) / 2)); u += o.icon.width + 4 }
    if (t) S.put(t, u, y + lift + Math.round((h - 14) / 2))
    if (o.key && !this.touch) this.S.put(type(o.key, {fill: c[3]}), x + w - type(o.key, {fill: c[3]}).width - 6, y + lift + Math.round((h - 14) / 2))
    if (o.off) { S.d.globalAlpha = .45; S.put(plate(w, h, {fill: c[2], r: 3}), x, y + lift); S.d.globalAlpha = 1 }
    hands.add(id, x, y - 1, w, h + 5, {label: o.label ?? o.text ?? '', ...o})
    return w
  }
  /** A notice, in letters that need no plate. Returns where it stands. */
  note(text: string, y: number, icon?: Pix): [number, number, number, number] {
    const p = type(text, line), more = icon ? icon.width + 5 : 0, x = Math.round((this.S.w - p.width - more) / 2)
    if (icon) this.S.put(icon, x, y + Math.round((22 - icon.height) / 2))
    this.S.put(p, x + more, y + 4)
    return [x - 8, y - 2, x + more + p.width + 8, y + 26]
  }
  private folds = new Map<string, ReturnType<typeof flow>>()
  /** A paragraph set to a width. */
  fold(text: string, width: number, lead = 17) {
    const id = text + '\u0001' + width + '/' + lead
    let f = this.folds.get(id)
    if (!f) { if (this.folds.size > 200) this.folds.clear(); this.folds.set(id, f = flow(text, width, 12, lead)) }
    return f
  }
  /** Asphalt with its grit, for pages that lie on the road. It moves along with whatever lies on it. */
  private ground = new Map<boolean, Pix>()
  asphalt(ox = 0, oy = 0) {
    const {S, dark} = this, N = 256
    let p = this.ground.get(dark)
    if (!p) {
      const base = dark ? ['#3b3f63', '#42476d', '#343757', '#4b5078'] : ['#6b7199', '#737aa3', '#636990', '#7d84ad']
      let s = 20261
      const rnd = () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0; return (s >>> 0) / 4294967296 }
      // Grit in two sizes, never in rows.
      const grit = new Uint8Array(N * N)
      for (let i = 0; i < N * N / 46; i++) { const x = Math.floor(rnd() * N), y = Math.floor(rnd() * N), c = 1 + Math.floor(rnd() * 3); grit[y * N + x] = c; if (rnd() < .3) grit[y * N + (x + 1) % N] = c }
      this.ground.set(dark, p = bake(N, N, (x, y) => base[grit[y * N + x]]))
    }
    const x0 = ((ox % N) + N) % N - N, y0 = ((oy % N) + N) % N - N
    for (let y = y0; y < S.h; y += N) for (let x = x0; x < S.w; x += N) S.d.drawImage(p, x, y)
  }
  private paints = new Map<string, Pix>()
  /** Letters painted on the road, a little worn. */
  painted(text: string, size: number, c = this.dark ? '#a9acd0' : '#dcdff2'): Pix {
    const id = text + size + c
    let p = this.paints.get(id)
    if (!p) {
      const b = bits(text, {face: 'KuaiLe', size, gap: Math.round(size / 12), trim: true})
      this.paints.set(id, p = bake(b.w, b.h, (x, y) => { const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, r = n - Math.floor(n), m = Math.sin((x >> 2) * 5.17 + (y >> 1) * 9.31) * 1931.7, q = m - Math.floor(m); return b.on[y * b.w + x] && r > .05 && q > .025 ? c : 0 }))
    }
    return p
  }
}
