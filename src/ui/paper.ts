// What the maps are drawn on: a sheet under the letters, on the same coarse grid as they are.
import {el, type Kit, type P2} from './kit'
import {pen, sheet, type Pix} from './pix'

/** Rows for a page with a map on it: finer than the street, so that words stay small beside the houses; but never too small to read, and always whole pixels. */
export const fine = () => { const r = devicePixelRatio || 1, h = innerHeight * r; return Math.max(360, Math.round(h / Math.max(Math.ceil(1.5 * r), Math.round(h / 540)))) }
interface Laid { pix: Pix, at: P2, k: number, alpha: number }
export class Paper {
  private readonly root = el('<div class="paper"><canvas></canvas></div>')
  private readonly canvas = this.root.firstElementChild as HTMLCanvasElement
  private readonly d = this.canvas.getContext('2d')!
  private readonly ids = new WeakMap<Pix, number>()
  private count = 0
  private list: Laid[] = []
  private c = '#ffffff'
  private was = ''
  constructor(private kit: Kit) { kit.root.prepend(this.root) }
  begin(c: string) { this.list = []; this.c = c }
  /** A picture with its upper left corner at a cell of the stage, each of its cells `k` cells wide. */
  put(pix: Pix | undefined, at: P2, k = 1, alpha = 1) { if (pix && alpha > .004) this.list.push({pix, at, k, alpha}) }
  /** Everything that lies there so far goes back under one colour. */
  veil(c: string, alpha: number) { const p = sheet(1, 1), d = pen(p); d.fillStyle = c; d.fillRect(0, 0, 1, 1); this.put(p, [0, 0], Math.max(this.kit.S.w, this.kit.S.h) + 2, alpha) }
  end(alpha: number) {
    const {canvas, d, ids} = this, {S} = this.kit, w = S.w * S.m, h = S.h * S.m, px = (n: number) => Math.round(n * S.m)
    this.root.style.opacity = String(Math.round(alpha * 100) / 100)
    const key = [w, h, this.c, ...this.list.map(q => [ids.get(q.pix) ?? (ids.set(q.pix, ++this.count), this.count), px(q.at[0]), px(q.at[1]), q.k.toFixed(4), q.alpha.toFixed(3)].join())].join(';')
    if (key === this.was) return
    this.was = key
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    canvas.style.width = S.canvas.style.width; canvas.style.height = S.canvas.style.height
    d.globalAlpha = 1; d.fillStyle = this.c; d.fillRect(0, 0, w, h); d.imageSmoothingEnabled = false
    for (const q of this.list) { d.globalAlpha = q.alpha; d.drawImage(q.pix, px(q.at[0]), px(q.at[1]), Math.round(q.pix.width * q.k * S.m), Math.round(q.pix.height * q.k * S.m)) }
    d.globalAlpha = 1
  }
  /** It fades by itself, over the street that is there again. */
  drop() { const {root} = this; root.classList.add('off'); setTimeout(() => root.remove(), 320) }
}
