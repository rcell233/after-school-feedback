// Between places: a walk along the sea wall, with the next name on it. What changes behind it changes out of sight.
import type {World} from '../../world/world'
import type {Ahead} from '../../world/ahead'
import type {Place} from '../../world/types'
import {clamp, type Kit} from '../kit'
import {gaze, type Dress} from './props'
import {faces, sides} from './names'
import {Shore} from './road'
import type {Veil} from './veil'

/** Inland there is no sea behind the wall. */
const inland = new Set<string>(['street', 'school'])
const soft = (k: number) => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)

export class Trip {
  /** The wall that is up. */
  shore?: Shore
  to?: Place
  private title = ''
  private at = 0
  private out = 0
  /** The same road in the place ahead, made ready while they walk along this one. */
  private next?: Shore
  constructor(private kit: Kit, private veil: Veil) {}
  /** Seconds until nothing of the old place is left to see. */
  readonly cover = .6
  get on() { return !!this.shore }
  get shut() { return this.shore?.shut ?? 0 }
  private make(w: World, dress?: Dress) { const s = this.kit.atlas[this.to!]; return new Shore(w, this.kit, this.title, s?.theme ?? '9caafa', faces, sides, this.at, !inland.has(this.to!), dress) }
  go(to: Place, title?: string, ahead?: Ahead) {
    this.at = this.kit.now; this.to = to; this.out = 0; this.title = title ?? this.kit.atlas[to]?.title ?? ''
    this.build()
    if (ahead) ahead.onMain = w => { this.next = this.make(w, this.shore?.dress) }
    this.kit.foley.play('trip')
  }
  private build() {
    const {w} = this.kit, was = this.shore, next = this.next?.w === w ? this.next : this.make(w, was && was.w !== w ? was.dress : undefined)
    // Nobody changes step.
    if (was) next.crew.forEach((c, i) => { c.a.phase = was.crew[i].a.phase })
    was?.drop(); if (this.next !== next) this.next?.drop()
    this.shore = next; this.next = undefined
  }
  /** They are there. The wall stays up long enough to have been read. */
  arrive() { if (this.shore) this.out = Math.max(this.kit.now + .16, this.at + 1.1) }
  /** Between the camera's step and the picture. */
  stand() {
    const {kit, veil} = this, {now, w} = kit, s = kit.game.screen
    if (!this.shore) return
    // A new place needs a new wall; it is walked on once before anyone sees it.
    if (veil.on && this.out) this.out = Math.max(this.out, now + .02)
    const fresh = this.shore.w !== w
    if (fresh) { this.build(); veil.lift(now) }
    const shore = this.shore
    shore.shut = this.out ? 1 - soft(clamp((now - this.out) / .5)) : soft(clamp((now - this.at) / .54))
    shore.align()
    if (this.out && shore.shut < .96) s.focus = gaze(kit); else if (shore.shut > .4) s.focus = shore.deep
    if (fresh) shore.step(now, 0, this.beat)
  }
  private get beat() { return this.kit.now * this.kit.w.tempo / 60 }
  /** After the picture. */
  step() {
    const {now, dt} = this.kit
    if (!this.shore) return
    this.shore.step(now, dt, this.beat)
    if (this.out && now - this.out > .5) { this.shore.drop(); this.shore = undefined }
  }
  drop() { this.shore?.drop(); this.next?.drop(); this.shore = this.next = undefined; this.out = 0 }
}
