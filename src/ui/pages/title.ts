// The title: five letters standing in the place itself, and the band around them. It is seen through the wide lens the place was made with.
import * as T from 'three'
import {clamp, type Kit, type P2, type Page} from '../kit'
import {pal, type Face} from '../pix'
import {crest, Curtain, dye, Extra, lens, near, paintOf, shots, spot, type Ground, type Rise} from '../stand/props'
import {Front} from '../stand/front'
import {faces, sides} from '../stand/names'
import {road} from '../stand/road'
import type {Solid} from '../stand/voxel'

const name = '放课后残响', big: Face = {face: 'KuaiLe', size: 40}

export class Title implements Page {
  private plank?: T.Group
  /** Holds the stage it brings along, with all that stands on it, in front of the place. */
  private front?: Front
  private band: Extra[] = []
  private perch: ({on: number, h: number} | undefined)[] = []
  private letters: Rise[] = []
  private start = 0
  private seen = 1
  private readonly cast: Curtain
  /** On the way out. The letters stand until the wall hides them. */
  leaving = false
  constructor(private kit: Kit, private words: Ground) { this.cast = new Curtain(kit); this.raise() }
  private raise() {
    this.lower()
    const {kit, words} = this, g = kit.game, {screen, w} = g, {dark} = kit, tone = kit.tone()
    const seen = this.seen = innerWidth / innerHeight, tall = seen < 1, [o, e, z, up = 0] = (tall ? undefined : lens[w.id]) ?? [0, 0, 1]
    screen.titled = screen.reference = true
    screen.recenter()
    screen.orbit = o; screen.elevation = e; screen.zoom = z * Math.max(1, seen / 1.9); screen.pan.set(0, up, 0)
    screen.track(w, 0, g.t, true)
    // An upright screen is too narrow for a row of five, and the open places were composed for a wide one. Of two rows the front one hides the back one unless they are seen from above.
    const low = 33 - screen.pitch * 180 / Math.PI
    if (tall && low > 0) { screen.elevation = low; screen.track(w, 0, g.t, true) }
    const open = tall ? undefined : shots[w.id], [u, v, k] = open ?? (tall ? [.51, .8, .84] : [.52, .85, .8]), floor = w.height(w.entry.x, w.entry.z), p = open ? spot(kit, u, v, floor) : near(kit, u, v, screen.distance * (w.id === 'stage' ? .8 : .42)), y = open ? floor : p.at.y, yaw = screen.yaw
    const px = p.wide * k * Math.min(1, 1.78 / seen) / (tall ? 130 : 218), rows = tall ? [[-1, -88], [0, -88], [1, -88], [-.92, 20], [.1, 20]] : [-2, -1, 0, 1, 2].map(i => [i, 0]), step = 44 * px, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw)
    // Where there is no open ground, the title brings a stretch of road of its own.
    if (!open) {
      const rig = this.plank = new T.Group()
      w.scene.add(rig); w.moving(b => tall ? road(b, -14, 6.4, tone, dark, 12) : road(b, -2.6, 1.7, tone, dark, 5), rig)
      rig.position.copy(p.at); rig.rotation.y = yaw; rig.scale.setScalar(p.wide / 17)
    }
    const solid = (i: number): Solid => ({px, depth: 7 * px, paint: paintOf(faces[i], dark), side: dye(sides[i], dark ? .3 : .06), edge: dye(pal.ink, 0), fat: 2})
    this.letters = [...name].map((c, i) => {
      const [col, row] = rows[i], o = col * step, f = row * px
      const r = words.letter(w, c, big, solid(i), p.at.x + rx * o + fx * f, y, p.at.z + rz * o + fz * f, yaw, kit.now + .12 + i * .09)
      r.calm = true
      return r
    })
    const top = (i: number, at: number) => crest(name[i], big, solid(i), at), put = (i: number, o: number, f: number): P2 => { const [col, row] = rows[i], a = col * step + o * px, b = (row + f) * px; return [p.at.x + rx * a + fx * b, p.at.z + rz * a + fz * b] }
    // One hides beside a letter, one stands on top, one sits, one is already playing.
    const scale = clamp(px / .034, open ? .8 : .3, 1.5)
    const make = (who: number, at: P2, h: number, pose: Parameters<Extra['at']>[3], dir = 0) => new Extra(w, who, w.actors.find(a => a.who === who)?.costume ?? '', scale).at(at[0], h, at[1], pose, dir)
    this.band = [make(0, put(0, -26, -5), y, 'stand', 1), make(1, put(1, 4, 0), y, 'stand'), make(2, put(2, 2, 5.2), y, 'sit'), make(3, tall ? put(4, 44, 4) : put(4, 3, 0), y, 'play', 7)]
    if (this.plank) {
      const front = this.front = new Front(kit)
      front.take(this.plank); this.letters.forEach(l => front.take(l.node)); this.band.forEach(b => front.cast(b.a))
    }
    this.perch = [undefined, {on: 1, h: top(1, .6)}, {on: 2, h: top(2, .55)}, tall ? undefined : {on: 4, h: top(4, .62)}]
    this.cast.hide(open ? p.deep + 2.5 : 0)
    screen.focusShift = p.deep - screen.focus + screen.focusShift
    this.start = kit.now
  }
  private lower() {
    this.front?.drop(); this.front = undefined
    this.plank?.removeFromParent(); this.plank?.traverse(o => (o as T.Mesh).geometry?.dispose()); this.plank = undefined
    this.words.clear(); this.band.forEach(b => b.drop()); this.band = []; this.letters = []
    this.cast.show(); this.kit.game.screen.focusShift = 0
  }
  /** Everything in the scene goes, and the lens is the walker's again. */
  drop() {
    this.lower()
    const s = this.kit.game.screen
    s.orbit = 0; s.elevation = 0; s.zoom = 1; s.pan.set(0, 0, 0); s.titled = s.reference = false
    s.track(this.kit.w, 0, this.kit.game.t, true)
  }
  /** The band breathes and plays, on the page and while it leaves. */
  live() {
    const {kit} = this, t = kit.now, {screen} = kit.game, beat = t * kit.w.tempo / 60
    if (!this.leaving && Math.abs(innerWidth / innerHeight - this.seen) > .02) this.raise()
    this.band.forEach((b, i) => {
      if (i === 0) b.a.dir = Math.sin(t * .9) > .2 ? 0 : 1
      // They wait on the ground, and their letter lifts them as it comes up.
      const p = this.perch[i], l = p && this.letters[p.on]
      if (l) b.y = l.y + Math.max(0, p.h + l.node.position.y - l.y)
      b.step(t, screen.yaw, screen.pitch, beat)
    })
  }
  draw(t: number) {
    const {kit} = this, {S} = kit
    if (clamp((t - this.start - .9) / .3) <= 0) return
    const a = kit.touch ? undefined : kit.act('Enter', '出门走走', Math.floor(t * 2) % 3 === 2)
    if (a) S.mid(a, S.w / 2, S.h - 40)
    else { const w = 78; kit.press('start', S.w / 2 - w / 2, S.h - 44, {text: '出门走走', w, h: 22, act: () => kit.game.start()}) }
  }
  key(e: KeyboardEvent) {
    if (['Enter', 'Space', 'KeyE'].includes(e.code)) { if (!e.repeat) this.kit.game.start(); return true }
    return e.code !== 'KeyV' && e.code !== 'KeyL'
  }
  down() { this.kit.game.start() }
}
