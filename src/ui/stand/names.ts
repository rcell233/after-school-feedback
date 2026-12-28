// Place names: letters that come up out of the ground beside the walker, stay long enough to read, and sink again.
import {clamp, spring, type Kit} from '../kit'
import {pal, ramp} from '../pix'
import {dye, paintOf, spot, type Ground, type Rise} from './props'

export const faces = [...ramp.map(r => r[1]), pal.cream], sides = [...ramp.map(r => r[2]), pal.lilac]

export class Names {
  /** What the corner of the picture says as well, and since when. */
  title = ''
  at = -9
  private up: Rise[] = []
  private queue: (() => void)[] = []
  private due = 0
  private rose = 0
  constructor(private kit: Kit, private words: Ground) {}
  /** The lens has to be at rest before the ground in front of it can be measured. */
  announce(title: string, wait = .5) {
    const {now} = this.kit
    this.title = title; this.at = this.rose = now; this.due = now + wait
    this.words.sink(now, 0, this.up); this.up = []; this.queue = []
  }
  /** Down with whatever stands there. */
  away() { this.words.sink(this.kit.now, .02, this.up); this.up = []; this.queue = []; this.due = 0 }
  /** Gone at once: the place itself is gone. */
  forget() { this.up = []; this.queue = [] }
  step(free: boolean) {
    const t = this.kit.now
    if (this.due && t > this.due) { if (free) this.rise(); this.due = 0 }
    this.queue.shift()?.()
    if (this.up.length && !this.queue.length && t - this.rose > 1.1 + this.up.length * .04) { this.words.sink(t, .02, this.up); this.up = [] }
  }
  private rise() {
    const {kit, words} = this, now = this.rose = kit.now, w = kit.w, y = w.player.ground, yaw = kit.game.screen.yaw, list = [...this.title].filter(c => c.trim()), rx = Math.cos(yaw), rz = -Math.sin(yaw)
    // Below the walkers, as near to the lens as the ground goes, where the least stands in front of it.
    const {tall} = kit.S, feet = kit.project(w.player.x, y, w.player.z)[1] / innerHeight + (tall ? .07 : .11), five = [-1, -.5, 0, .5, 1]
    const free = (x: number, z: number) => w.inside(x, z) || !w.city && z > w.bounds[3]
    const reach = w.city ? 3 : 1.8, share = Math.min((tall ? .13 : .056) * list.length, tall ? .84 : .58)
    let p: ReturnType<typeof spot> | undefined, px = 0, best = 0
    for (const size of [1, .8]) for (const v of tall ? [.66, .69, .72, .76] : [.87, .83, .79, .75]) for (const u of [.5, .4, .6, .32, .68]) {
      if (v < feet || best > .98 || Math.abs(u - .5) + size * share / 2 > .49) continue
      // The ground there may lie lower than where they stand: off the edge of a stage, down some steps.
      let q = spot(kit, u, v, y)
      const floor = w.terrain(q.at.x, q.at.z)
      if (Math.abs(floor - y) > .04) q = spot(kit, u, v, floor)
      const s = size * q.wide * share / (list.length * 25), half = (list.length - 1) * 13 * s
      if (!five.every(k => { const x = q.at.x + rx * half * k, z = q.at.z + rz * half * k; return w.inside(x, z) && Math.abs(w.terrain(x, z) - floor) < .04 })) continue
      // Every letter is looked at in three places, a quarter of a metre at a time towards the lens.
      let seen = 0
      for (let i = 0; i < list.length * 3; i++) {
        const o = (Math.floor(i / 3) - (list.length - 1) / 2) * 26 * s + (i % 3 - 1) * 9 * s
        let d = .25
        while (d < reach && free(q.at.x + rx * o - rz * d, q.at.z + rz * o + rx * d)) d += .25
        if (d >= reach) seen += 1 / list.length / 3
      }
      if (seen > best + .01) { best = seen; p = q; px = s }
    }
    // Mostly hidden letters say nothing: the name in the corner has to do.
    if (!p || best < .75) return
    // One letter a frame: cutting all of them at once would hold the picture up.
    const at = p.at, {dark} = kit
    this.queue = list.map((c, i) => () => {
      const o = (i - (list.length - 1) / 2) * 26 * px
      const r = words.letter(w, c, {face: 'KuaiLe', size: 22}, {px, depth: 5 * px, paint: paintOf(faces[i % 5], dark), side: dye(sides[i % 5], dark ? .3 : .06), edge: dye(pal.ink, 0), fat: 1}, at.x + rx * o, at.y, at.z + rz * o, yaw, now + i * .04)
      r.brisk = true; this.up.push(r)
    })
  }
  /** The name in the corner slides in when it changes. */
  get slide() { return spring(clamp((this.kit.now - this.at) / .3)) }
}
