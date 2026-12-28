// A list that is longer than the room there is for it.
import {clamp} from './kit'
import {pal, plate, type Stage} from './pix'

export class Scroll {
  y = 0
  private goal = 0
  private most = 0
  wheel(e: WheelEvent) { this.by(e.deltaMode === 1 ? e.deltaY * 14 : e.deltaMode === 2 ? e.deltaY * 160 : e.deltaY * .42) }
  by(n: number) { this.goal = clamp(this.goal + n, 0, this.most) }
  reset() { this.y = this.goal = 0 }
  /** Bring a row into sight. */
  reach(top: number, tall: number, room: number) { this.goal = clamp(this.goal, top + tall - room, top) }
  /** Draw a list of `long` cells in a window. The list is told where it begins and which part of it can be seen. */
  view(S: Stage, x: number, y: number, w: number, h: number, long: number, dt: number, draw: (top: number, from: number, to: number) => void) {
    this.most = Math.max(0, long - h); this.goal = clamp(this.goal, 0, this.most)
    this.y += (this.goal - this.y) * Math.min(1, dt * 20)
    if (Math.abs(this.goal - this.y) < .3) this.y = this.goal
    const off = Math.round(this.y)
    S.within(x, y, w, h, () => draw(y - off, off, off + h))
    if (!this.most) return
    const bar = Math.max(14, Math.round(h * h / long)), at = y + Math.round((h - bar) * this.y / this.most)
    S.rect(x + w + 1, y, 2, h, '#e4e0f4'); S.put(plate(4, bar, {fill: pal.lilac, line: pal.ink, r: 1}), x + w, at)
  }
}
