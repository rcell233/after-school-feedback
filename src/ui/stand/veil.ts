// The last picture stays over the game for a moment and fades: what changes under it reads as a change of light, not as a cut.
import {clamp} from '../kit'
export class Veil {
  private c = document.createElement('canvas')
  private k = 1; private last = 0
  constructor(parent: HTMLElement) {
    this.c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    this.c.dataset.veil = ''; this.c.hidden = true; parent.prepend(this.c)
  }
  /** Keep the picture that has just been drawn. The browser lets it be read only until the end of this frame.
   * `clear` is a strip of it, in parts of the height, that is not kept: whoever walks there walks on, without a ghost of themselves. */
  keep(src: HTMLCanvasElement, clear?: readonly [number, number]) {
    if (!this.c.hidden) return
    if (this.c.width !== src.width || this.c.height !== src.height) { this.c.width = src.width; this.c.height = src.height }
    const d = this.c.getContext('2d')!, {width: w, height: h} = src
    d.globalCompositeOperation = 'copy'; d.drawImage(src, 0, 0)
    if (!clear) return
    // Whole pixels only: an edge between two of them is drawn by another program, which `warm` would not have asked for.
    const a = Math.round(clear[0] * h), b = Math.round(clear[1] * h), up = a - Math.round(h * .1), soft = d.createLinearGradient(0, up, 0, a)
    soft.addColorStop(0, '#0000'); soft.addColorStop(1, '#000')
    d.globalCompositeOperation = 'destination-out'; d.fillStyle = soft; d.fillRect(0, up, w, b - up)
  }
  /** Some browsers make the program for a way of drawing only when it is first used, and hold everything up for a tenth of a second.
   * So it is used once while the loading picture still covers all of this. */
  warm(src: HTMLCanvasElement, t: number) { this.keep(src, [.4, .6]); this.lift(t) }
  lift(t: number) { this.k = 0; this.last = t; this.c.hidden = false }
  get on() { return this.k < 1 }
  step(t: number) {
    // A new place often begins with a long frame. That must not swallow the fade.
    const k = this.k = clamp(this.k + Math.min(t - this.last, .034) / .3)
    this.last = t; this.c.style.opacity = String(1 - k * k * (3 - 2 * k)); this.c.hidden = k >= 1
  }
}
