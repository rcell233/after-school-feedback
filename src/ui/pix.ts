// Pixel art for the interface: one coarse grid, hard edges, colours taken from the cast sheets.
export type Pix = HTMLCanvasElement
type C2 = CanvasRenderingContext2D

/** Colours that already occur in public/cast. */
export const pal = {
  ink: '#291830', night: '#2d2543', plum: '#51233a', slate: '#484a77', lilac: '#a195c7', mist: '#d8d6f2',
  cream: '#fffdf4', skin: '#ffe8d4', butter: '#fff5bc', tan: '#f2ab92', brown: '#9c5141',
  sky: '#52d8ff', sea: '#256d9d', abyss: '#1c507d', lemon: '#ffd332',
}
/** Light, body, shade and depth of each member's hair. */
export const ramp = [
  ['#ffdbdc', '#ff98b9', '#d75c8e', '#85365e'],
  ['#fff5bc', '#ffda69', '#e99e45', '#9d4b30'],
  ['#8db5ff', '#506bc8', '#354694', '#202451'],
  ['#ff9b9b', '#f34c58', '#c32c46', '#7e1f42'],
] as const

export function sheet(w: number, h: number): Pix {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  c.getContext('2d')!.imageSmoothingEnabled = false
  return c
}
export const pen = (c: Pix) => { const d = c.getContext('2d')!; d.imageSmoothingEnabled = false; return d }
const hex = new Map<string, number>()
/** '#rrggbb' as a little-endian RGBA word. */
export function word(c: string) {
  let v = hex.get(c)
  if (v === undefined) hex.set(c, v = (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0)
  return v
}
/** Fill a picture from a rule that names a colour, or nothing, for every cell. */
export function bake(w: number, h: number, rule: (x: number, y: number) => string | undefined | false | 0 | null): Pix {
  const c = sheet(w, h), d = pen(c), im = d.createImageData(c.width, c.height), px = new Uint32Array(im.data.buffer)
  for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, i++) { const v = rule(x, y); if (v) px[i] = word(v) }
  d.putImageData(im, 0, 0)
  return c
}
/** Small art written out as rows of letters. */
export const icon = (rows: string[], key: Record<string, string>) => bake(Math.max(...rows.map(r => r.length)), rows.length, (x, y) => key[rows[y][x]])

export interface Face {
  face?: string
  size?: number
  weight?: number
  /** Extra cells between characters. */
  gap?: number
  fill?: string
  hi?: string
  lo?: string
  line?: string
  /** Outline thickness, then how far the outline drops below the letter. */
  fat?: number
  drop?: number
  /** Coverage at which a cell counts as filled, 0–255. */
  cut?: number
  /** Keep only the ink. Otherwise the box is one line high. */
  trim?: boolean
}
/** `foot`: how many cells the lowest ink is above the line that letters are written on. */
export interface Bits { w: number, h: number, on: Uint8Array, foot?: number }
/** One-bit letters. Vector faces lose their soft edge, pixel faces come through untouched. */
export function bits(text: string, o: Face): Bits {
  const key = [text, o.size, o.gap, o.weight, o.face, o.trim, o.cut].join('\u0001')
  let b = read.get(key)
  if (!b) { if (read.size > 600) read.clear(); read.set(key, b = scan(text, o)) }
  return b
}
const read = new Map<string, Bits>()
// Letters are read back from here. On an ordinary canvas that would have to wait for the graphics card.
const slate = document.createElement('canvas'), chalk = slate.getContext('2d', {willReadFrequently: true})!
function scan(text: string, o: Face): Bits {
  const size = o.size ?? 12, gap = o.gap ?? 0, probe = chalk, font = `${o.weight ?? 400} ${size}px ${o.face ?? 'Pixel'}, Pixel`
  probe.font = font
  const chars = gap || o.face && o.face !== 'Pixel' ? [...text] : [text]
  const step = chars.map(c => Math.ceil(probe.measureText(c).width) + gap)
  const w = Math.max(1, step.reduce((a, b) => a + b, 0) - gap), H = o.trim ? Math.ceil(size * 1.5) : Math.ceil(size * 1.17)
  const c = slate, d = chalk
  c.width = w + 4; c.height = H
  d.font = font; d.textBaseline = 'alphabetic'
  let x = 2
  chars.forEach((s, i) => { d.fillText(s, x, Math.round(size * (o.trim ? 1.08 : .9))); x += step[i] })
  const a = d.getImageData(0, 0, c.width, H).data, cut = o.cut ?? 128
  let x0 = 0, x1 = c.width, y0 = 0, y1 = H
  const at = (x: number, y: number) => a[(y * c.width + x) * 4 + 3] >= cut
  if (o.trim) {
    x0 = c.width; x1 = 0; y0 = H; y1 = 0
    for (let y = 0; y < H; y++) for (let x = 0; x < c.width; x++) if (at(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1) }
    if (x1 <= x0) { x0 = y0 = 0; x1 = y1 = 1 }
  } else { x0 = 2; x1 = c.width - 2 }
  const on = new Uint8Array((x1 - x0) * (y1 - y0))
  for (let y = y0, i = 0; y < y1; y++) for (let x = x0; x < x1; x++, i++) on[i] = +at(x, y)
  return {w: x1 - x0, h: y1 - y0, on, foot: Math.round(size * (o.trim ? 1.08 : .9)) - y1}
}
/** Grow a mask by whole cells, square corners cut every other step. */
export function grow(b: Bits, n: number): Bits {
  let on = b.on, w = b.w, h = b.h
  for (let k = 0; k < n; k++) {
    const W = w + 2, H = h + 2, out = new Uint8Array(W * H)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on[y * w + x])
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (!(k % 2) && i !== 1 && j !== 1) continue; else out[(y + j) * W + x + i] = 1
    on = out; w = W; h = H
  }
  return {w, h, on}
}
const typed = new Map<string, Pix & {pad?: number}>()
/** Lettering shaded the way the sprites are: dark contour, lit top edge, darker foot. */
export function type(text: string, o: Face = {}): Pix {
  const key = text + '\u0001' + JSON.stringify(o)
  let c = typed.get(key)
  if (c) return c
  if (typed.size > 900) typed.clear()
  const b = bits(text, o), fat = o.line ? o.fat ?? 1 : 0, drop = o.line ? o.drop ?? 0 : 0
  const W = b.w + fat * 2, H = b.h + fat * 2 + drop, g = fat ? grow(b, fat) : b
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < b.w && y < b.h && !!b.on[y * b.w + x]
  const wide = (x: number, y: number) => x >= 0 && y >= 0 && x < g.w && y < g.h && !!g.on[y * g.w + x]
  const fill = o.fill ?? pal.cream, thick = (o.size ?? 12) > 30 ? 2 : 1
  c = bake(W, H, (x, y) => {
    const u = x - fat, v = y - fat
    if (on(u, v)) {
      if (o.lo && (!on(u, v + 1) || thick > 1 && !on(u, v + 2))) return o.lo
      if (o.hi && (!on(u, v - 1) || thick > 1 && !on(u - 1, v))) return o.hi
      return fill
    }
    if (!o.line) return
    for (let k = 0; k <= drop; k++) if (wide(x, y - k)) return o.line
  })
  typed.set(key, c)
  return c
}
export const measure = (text: string, o: Face = {}) => { const d = pen(sheet(1, 1)); d.font = `${o.weight ?? 400} ${o.size ?? 12}px ${o.face ?? 'Pixel'}`; return Math.ceil(d.measureText(text).width) + (o.gap ?? 0) * Math.max(0, text.length - 1) }

/** Where every character of a paragraph goes. Closing marks never start a line. */
export function flow(text: string, width: number, size = 12, lead = 18) {
  const out: {c: string, x: number, y: number}[] = [], d = pen(sheet(1, 1))
  d.font = size + 'px Pixel'
  let x = 0, y = 0
  for (const c of text) {
    const w = Math.ceil(d.measureText(c).width)
    if (c === '\n' || x + w > width && !'，。、！？…）」』：；'.includes(c)) { x = 0; y += lead }
    if (c === '\n') continue
    out.push({c, x, y}); x += w
  }
  return {glyphs: out, height: y + lead, lines: y / lead + 1, width: Math.max(0, ...out.map(g => g.x)) + size}
}

export const wide = (r: number) => Array.from({length: r}, (_, y) => Math.round(r - Math.sqrt(Math.max(0, r * r - (r - y - .5) ** 2))))
/** A panel with stepped corners. Returns true inside it. */
export function inPlate(x: number, y: number, w: number, h: number, r: number, cut = wide(r)) {
  if (x < 0 || y < 0 || x >= w || y >= h) return false
  const e = Math.min(y, h - 1 - y), i = e < r ? cut[e] : 0
  return x >= i && x < w - i
}
const plates = new Map<string, Pix>()
export function plate(w: number, h: number, o: {fill: string, line?: string, hi?: string, lo?: string, r?: number, fat?: number, drop?: number}): Pix {
  w = Math.round(w); h = Math.round(h)
  const key = [w, h, JSON.stringify(o)].join()
  let c = plates.get(key)
  if (c) return c
  if (plates.size > 300) plates.clear()
  const r = o.r ?? 3, f = o.line ? o.fat ?? 1 : 0, drop = o.drop ?? 0, a = wide(r + f), b = wide(r)
  c = bake(w, h + drop, (x, y) => {
    const u = x - f, v = y - f, W = w - f * 2, H = h - f * 2
    if (inPlate(u, v, W, H, r, b)) {
      if (o.lo && !inPlate(u, v + 1, W, H, r, b)) return o.lo
      if (o.hi && !inPlate(u, v - 1, W, H, r, b)) return o.hi
      return o.fill
    }
    for (let k = 0; k <= drop; k++) if (inPlate(x, y - k, w, h, r + f, a)) return o.line ?? o.lo
  })
  plates.set(key, c)
  return c
}

/** Cells in the height of the picture: what stays on it, and the words of a conversation. */
export const HUD = 360, TALK = 400
/** The whole interface is drawn here, on one coarse grid, and enlarged to the size of the window. */
export class Stage {
  readonly canvas = document.createElement('canvas')
  readonly d: C2
  /** Stage size in cells, and CSS pixels per cell. */
  w = 0
  h = 0
  u = 2
  /** Device pixels a cell is drawn with. */
  m = 1
  constructor(parent: HTMLElement, z = 0) {
    this.canvas.style.cssText = `position:absolute;left:0;top:0;z-index:${z}`
    parent.append(this.canvas)
    this.d = pen(this.canvas)
    this.fit()
  }
  /** Taller than wide, as on a telephone. */
  get tall() { return innerWidth < innerHeight * .8 }
  /** CSS pixels per cell. */
  unit(rows = HUD) { return this.tall ? innerWidth / 300 : Math.min(innerHeight / rows, innerWidth / (rows * 1.49)) }
  /** How many cells there would be with so many rows. */
  size(rows = HUD): [number, number] { const u = this.unit(rows); return [Math.ceil(innerWidth / u - .01), Math.ceil(innerHeight / u - .01)] }
  fit(rows = HUD) {
    const u = this.unit(rows), r = devicePixelRatio || 1, m = Math.max(1, Math.ceil(u * r - .01))
    const [w, h] = this.size(rows)
    if (w === this.w && h === this.h && u === this.u && m === this.m) return false
    this.w = w; this.h = h; this.u = u; this.m = m
    this.canvas.width = w * m; this.canvas.height = h * m
    this.canvas.style.width = w * u + 'px'; this.canvas.style.height = h * u + 'px'
    this.d.imageSmoothingEnabled = false
    return true
  }
  clear() { this.d.setTransform(this.m, 0, 0, this.m, 0, 0); this.d.globalAlpha = 1; this.d.clearRect(0, 0, this.w, this.h) }
  /** Draw at whole cells, optionally enlarged by a whole number. */
  put(p: Pix, x: number, y: number, k = 1, flip = false) {
    const d = this.d, w = p.width * k, h = p.height * k
    x = Math.round(x); y = Math.round(y)
    if (!flip) return d.drawImage(p, x, y, w, h)
    d.save(); d.translate(x + w, y); d.scale(-1, 1); d.drawImage(p, 0, 0, w, h); d.restore()
  }
  mid(p: Pix, x: number, y: number, k = 1) { this.put(p, x - p.width * k / 2, y, k) }
  /** Part of a picture, unscaled. */
  part(p: CanvasImageSource, x: number, y: number, w: number, h: number, X: number, Y: number) { if (w > 0 && h > 0) this.d.drawImage(p, x, y, w, h, Math.round(X), Math.round(Y), w, h) }
  rect(x: number, y: number, w: number, h: number, c: string) { this.d.fillStyle = c; this.d.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
  write(text: string, x: number, y: number, o: Face = {}) { const p = type(text, o); this.put(p, x, y); return p.width }
  /** A paragraph, broken into rows. */
  para(f: ReturnType<typeof flow>, x: number, y: number, o: Face = {}, shown = Infinity) {
    let i = 0
    for (const g of f.glyphs) { if (i++ >= shown) break; if (g.c.trim()) this.put(type(g.c, o), x + g.x, y + g.y) }
  }
  /** Screen position, in cells, of a CSS point. */
  at(p: readonly number[]): [number, number] { return [p[0] / this.u, p[1] / this.u] }
  /** Everything drawn inside stays within a box. */
  within(x: number, y: number, w: number, h: number, draw: () => void) { const d = this.d; d.save(); d.beginPath(); d.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); d.clip(); draw(); d.restore() }
}

// Sprites. Frame order follows public/cast: 16 columns × 24 rows of 48 cells.
export type Pose = 'idle' | 'blink' | 'walk' | 'play' | 'seat' | 'kneel' | 'jam' | 'melt' | 'nap'
/** Column and row of a pose. `dir` counts eighths of a turn, 0 faces the camera, 2 looks right. */
export function cell(pose: Pose, dir = 0, f = 0, indoor = true): [number, number] {
  const r = dir & 7, base = indoor ? 8 : 0
  switch (pose) {
    case 'idle': return [f & 1, base + r]
    case 'blink': return [2, base + r]
    case 'walk': return [4 + (f & 3), base + r]
    case 'play': return [12 + (f & 3), r]
    case 'kneel': return [12 + (f & 3), 8 + r]
    case 'seat': return [f & 1, 16 + r]
    case 'jam': return [12 + (f & 3), 16 + r]
    case 'melt': return [8 + (f & 3), 16]
    case 'nap': return [12 + (f & 3), 16]
  }
}

/** Four tones around any colour, for speakers who have no hair ramp of their own. */
export function tones(hex: string): readonly [string, string, string, string] {
  const n = parseInt(hex.replace('#', ''), 16), c = [n >> 16, n >> 8 & 255, n & 255]
  const mix = (t: number[], k: number) => '#' + c.map((v, i) => Math.round(v + (t[i] - v) * k).toString(16).padStart(2, '0')).join('')
  return [mix([255, 253, 244], .5), mix(c, 0), mix([81, 35, 58], .32), mix([41, 24, 48], .62)]
}
const blocks = new Map<string, Pix>()
export interface Chunk extends Face { side?: string, deep?: number }
/** Letters with a visible underside: contour, coloured flank, lit face. */
export function chunk(text: string, o: Chunk): Pix {
  const key = text + '\u0001' + JSON.stringify(o)
  let c = blocks.get(key)
  if (c) return c
  if (blocks.size > 300) blocks.clear()
  const fat = o.fat ?? 1, deep = o.deep ?? 3, line = o.line ?? pal.ink, side = o.side ?? line, fill = o.fill ?? pal.cream
  const b = bits(text, {trim: true, ...o}), g = grow(b, fat), O = grow(g, 1), thick = (o.size ?? 12) > 26 ? 2 : 1
  const hit = (m: Bits, x: number, y: number) => x >= 0 && y >= 0 && x < m.w && y < m.h && !!m.on[y * m.w + x]
  c = bake(O.w, O.h + deep, (x, y) => {
    const u = x - 1 - fat, v = y - 1 - fat
    if (hit(b, u, v)) {
      if (o.lo && (!hit(b, u, v + 1) || thick > 1 && !hit(b, u, v + 2))) return o.lo
      if (o.hi && !hit(b, u, v - 1)) return o.hi
      return fill
    }
    if (hit(g, x - 1, y - 1)) return line
    for (let k = 1; k <= deep; k++) if (hit(g, x - 1, y - 1 - k)) return side
    for (let k = 0; k <= deep; k++) if (hit(O, x, y - k)) return line
  })
  blocks.set(key, c)
  return c
}
/** The same treatment for a panel or a key cap. */
export function slab(w: number, h: number, o: {fill: string, side: string, line?: string, hi?: string, r?: number, deep?: number, lip?: string}): Pix {
  w = Math.round(w); h = Math.round(h)
  const key = 'slab' + [w, h, JSON.stringify(o)].join()
  let c = plates.get(key)
  if (c) return c
  const r = o.r ?? 4, deep = o.deep ?? 4, line = o.line ?? pal.ink, a = wide(r + 1), b = wide(r)
  c = bake(w, h + deep, (x, y) => {
    if (inPlate(x - 1, y - 1, w - 2, h - 2, r, b)) {
      if (o.hi && !inPlate(x - 1, y - 2, w - 2, h - 2, r, b)) return o.hi
      if (o.lip && !inPlate(x - 1, y, w - 2, h - 2, r, b)) return o.lip
      return o.fill
    }
    for (let k = 1; k <= deep; k++) if (inPlate(x - 1, y - 1 - k, w - 2, h - 2, r, b)) return o.side
    for (let k = 0; k <= deep; k++) if (inPlate(x, y - k, w, h, r + 1, a)) return line
  })
  plates.set(key, c)
  return c
}
/** Height, in cells above the baseline, of the ink around a column. */
export function topAt(b: Bits, x: number, r = 3) {
  for (let y = 0; y < b.h; y++) for (let i = Math.max(0, Math.round(x - r)); i <= Math.min(b.w - 1, x + r); i++) if (b.on[y * b.w + i]) return b.h - y
  return 0
}
