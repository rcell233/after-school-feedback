// The four walk by the sea. The stripe on the wall follows real loading progress.
import {clamp} from '../kit'
import {Stage} from '../pix'
import {Coast} from './loadingCoast'

/** Everything drawn on canvas needs its letters at hand first. */
export const letters = () => Promise.all(['40px KuaiLe', '12px Pixel'].map(f => document.fonts.load(f, '放课后残响 12:40 ESC')))

const soft = (k: number) => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)
export class Loading {
  private S: Stage
  private box = document.createElement('div')
  private goal = 0
  private k = 0
  private last = performance.now()
  private born = this.last
  private out = 0
  private run = 0
  private coast?: Coast
  /** Whoever leads the way walks in front. */
  private crew = [1, 2, 3, 0].map(n => {
    const img = new Image()
    img.crossOrigin = 'anonymous' // Share the request with the game's texture loader.
    img.src = import.meta.env.BASE_URL + `cast/${n}.png`
    return img
  })
  constructor(root: HTMLElement) {
    this.box.id = 'loader'; this.box.setAttribute('role', 'status'); this.box.setAttribute('aria-label', '正在载入')
    root.append(this.box)
    this.S = new Stage(this.box)
    this.frame()
  }
  set(n: number) { this.goal = Math.max(this.goal, n) }
  /** The town stands: the wall goes down in front of it, as it does at the end of any walk. */
  leave() { this.goal = 1; this.out ||= performance.now() + 300 }
  private frame = () => {
    if (!this.box.isConnected) return
    this.run = requestAnimationFrame(this.frame)
    this.paint()
  }
  private paint() {
    const {S} = this, now = performance.now(), dt = Math.min(.05, (now - this.last) / 1000), t = (now - this.born) / 1000
    this.last = now
    this.k = Math.min(this.goal, this.k + Math.max(this.out ? 1.6 : .1, (this.goal - this.k) * 4) * dt)
    // Even on a cached start, fill the stripe before the wall slides away.
    if (this.out) this.k = Math.max(this.k, clamp(1 - (this.out - now) / 300))
    if (this.out && now > this.out + 520) {
      cancelAnimationFrame(this.run)
      this.box.remove()
      this.coast = undefined
      this.crew = []
      S.canvas.width = S.canvas.height = 1
      return
    }
    const resized = S.fit(270), near = S.tall ? Math.round(S.m * 1.5) / S.m : 1
    if (!this.coast || resized) this.coast = new Coast(S.w, S.h, near)
    const {coast} = this, {d} = S, shut = this.out ? 1 - soft(clamp((now - this.out) / 500)) : 1
    S.clear()
    d.globalAlpha = clamp((shut - .3) / .6)
    coast.sky(d, t)
    d.globalAlpha = 1
    const size = 48 * near, apart = S.tall ? 64 : 50, y = Math.round(coast.top + (1 - shut) * (S.h - coast.top + size))
    coast.walk(d, t, y, this.k)
    if (!this.crew.every(img => img.complete)) return
    this.crew.forEach((img, i) => {
      if (!img.naturalWidth) return
      const x = Math.round(S.w / 2 + (i - 1.5) * apart)
      const step = (4 + Math.floor(t * 1.25 / 1.14 * 8 + [2.4, 5, 1, 0][i]) % 8) * 48
      S.rect(x - 9 * near, y + 1, 22 * near, 2, '#beb6cd')
      S.rect(x - 6 * near, y, 16 * near, 2, '#938eaf')
      d.drawImage(img, step, 96, 48, 48, x - size / 2, Math.round(y - 46 * near) + 2, size, size)
    })
  }
}
