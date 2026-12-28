// Things that really stand in the scene: words, arrows, and members placed for a picture.
import * as T from 'three'
import {Actor} from '../../world/actors'
import type {World} from '../../world/world'
import type {Kit as Build} from '../../engine/geometry'
import type {Dye} from '../../engine/art'
import {clamp, spring, type Kit} from '../kit'
import {bits, topAt, type Face} from '../pix'
import {word, type Solid} from './voxel'

/** Baseline of the title on screen and how wide it runs, for the places with open ground. Elsewhere it stands on a stage of its own. */
export const shots: Record<string, [number, number, number]> = {island: [.515, .775, .77], bay: [.52, .78, .78], candle: [.52, .88, .78], street: [.52, .88, .8], stage: [.5, .775, .68]}
/** Small corrections to the authored shot, so nothing stands in front of the letters: orbit, tilt, zoom, and how far the lens is raised. */
export const lens: Record<string, [number, number, number, number?]> = {island: [0, 1.2, 1.28, 1.2], katase: [12, 3, 1], bay: [0, -7.1, 1.06], stage: [0, -4, 1.14, .1]}

export const dye = (c: string, glow = .16): Dye => ({c: c.replace('#', ''), gloss: .24, glow})
/** Daylight greys a yellow more than a blue, so each hue gets its own lift. */
const lift: Record<string, number> = {'#ffda69': .5, '#ff98b9': .28, '#f34c58': .3, '#506bc8': .26}
export const paintOf = (c: string, night: boolean) => dye(c, night ? .66 : lift[c] ?? .16)

/** Up from below without a jolt: whoever stands on it stays standing. It ends a hand's breadth too high and comes to rest. */
export const climb = (q: number) => 1 + 2.1 * (q - 1) ** 3 + 1.1 * (q - 1) ** 2

/** The point at a given depth behind a fraction of the screen, and how wide the view is there. */
export function near(kit: Kit, u: number, v: number, deep: number) {
  const cam = kit.game.screen.cam, d = new T.Vector3(u * 2 - 1, 1 - v * 2, .5).unproject(cam).sub(cam.position), f = cam.getWorldDirection(new T.Vector3())
  return {at: cam.position.clone().addScaledVector(d, deep / d.dot(f)), deep, wide: 2 * deep * Math.tan(cam.fov * Math.PI / 360) * cam.aspect / cam.zoom}
}
/** The point of the ground seen at a fraction of the screen, and how wide the view is there. */
export function spot(kit: Kit, u: number, v: number, y: number) {
  const cam = kit.game.screen.cam, d = new T.Vector3(u * 2 - 1, 1 - v * 2, .5).unproject(cam).sub(cam.position).normalize()
  const k = d.y < -.02 ? (y - cam.position.y) / d.y : 14
  const at = cam.position.clone().addScaledVector(d, Math.min(k, 46)), f = cam.getWorldDirection(new T.Vector3())
  const deep = at.clone().sub(cam.position).dot(f)
  return {at, deep, wide: 2 * deep * Math.tan(cam.fov * Math.PI / 360) * cam.aspect / cam.zoom}
}
export interface Rise { node: T.Group, h: number, y: number, from: number, down?: number, gone?: boolean, brisk?: boolean, calm?: boolean, x: number, z: number, w: number }
/** Letters that push up through the ground and sink back into it. */
export class Ground {
  readonly list: Rise[] = []
  letter(w: World, char: string, face: Face, s: Solid, x: number, y: number, z: number, yaw: number, from: number, extra?: (b: Build, h: number) => void): Rise {
    let size = {w: 1, h: 1}
    const node = w.moving(b => { size = word(b, char, face, s); extra?.(b, size.h) })
    node.position.set(x, y - size.h * 1.4, z); node.rotation.y = yaw
    node.visible = false; node.userData.letter = true
    const r: Rise = {node, h: size.h, y, from, x, z, w: size.w}
    this.list.push(r)
    return r
  }
  step(t: number) {
    for (const r of this.list) {
      const q = clamp((t - r.from) / (r.calm ? .5 : r.brisk ? .44 : .62)), k = r.calm ? climb(q) : spring(q), d = r.down === undefined ? 0 : clamp((t - r.down) / (r.brisk ? .2 : .3))
      r.node.visible = t >= r.from && d < 1
      r.node.position.y = r.y - r.h * 1.12 * (1 - k) - r.h * 1.2 * d * d
      if (d >= 1) r.gone = true
    }
    for (let i = this.list.length; i--;) if (this.list[i].gone) { this.drop(this.list[i]); this.list.splice(i, 1) }
  }
  sink(t: number, gap = .05, only?: Rise[]) { (only ?? this.list).forEach((r, i) => { r.down ??= t + i * gap }) }
  private drop(r: Rise) { r.node.removeFromParent(); r.node.traverse(o => (o as T.Mesh).geometry?.dispose()) }
  clear() { this.list.forEach(r => this.drop(r)); this.list.length = 0 }
}
/** Height, in metres, of the top of a letter near one of its columns. */
export const crest = (char: string, face: Face, s: Solid, u: number) => {
  const b = bits(char, {trim: true, ...face})
  return (topAt(b, b.w * u) + (s.fat ?? 1) * 2 - (s.fat ?? 1)) * s.px
}

/** Holds the lens at an angle of its own while something stands before it. The game's own easing goes on underneath. */
export class Lean {
  k = 0
  constructor(private kit: Kit, private deg: number) {}
  /** Call between the game's camera and the drawing. Returns the angle in use. */
  step(on: boolean, dt: number, deep: number) {
    const s = this.kit.game.screen
    this.k += ((on ? 1 : 0) - this.k) * (1 - Math.exp(-dt * 8.5))
    if (!on && this.k < .004) this.k = 0
    const p = s.pitch + (this.deg * Math.PI / 180 - s.pitch) * this.k
    if (!this.k) return p
    s.cam.position.setFromSphericalCoords(s.distance, Math.PI / 2 - p, s.yaw).add(s.aim); s.cam.lookAt(s.aim); s.cam.updateMatrixWorld()
    s.focus += (deep - s.focus) * this.k
    return p
  }
  /** At once, for a picture nobody sees coming. */
  rest() { this.k = 0 }
}
/** How far the lens is from whoever leads: where the picture is sharp while walking. */
export function gaze(kit: Kit) {
  const cam = kit.game.screen.cam, a = kit.game.w.player
  return new T.Vector3(a.x, a.ground + .66, a.z).sub(cam.position).dot(cam.getWorldDirection(new T.Vector3()))
}

/** What the four wear in a place. They keep it on until they are there. */
export type Dress = readonly Actor['costume'][]
export const dressed = (w: World): Dress => [0, 1, 2, 3].map(who => w.actors.find(a => a.who === who)?.costume ?? '')

/** Takes the real members, and anyone standing nearer than a depth, out of the picture for a while. */
export class Curtain {
  private gone: T.Object3D[] = []
  constructor(private kit: Kit) {}
  hide(deep = 0) {
    const cam = this.kit.game.screen.cam, f = cam.getWorldDirection(new T.Vector3())
    for (const a of this.kit.game.w.actors) if ((a.who < 4 || a.root.position.clone().sub(cam.position).dot(f) < deep) && a.root.scale.x > .5) { a.root.scale.setScalar(1e-4); this.gone.push(a.root) }
  }
  show() { this.gone.forEach(o => o.scale.setScalar(1)); this.gone = [] }
}

export type Stand = 'stand' | 'sit' | 'mat' | 'play'
/** A member outside the game's own bookkeeping: posed for the title or the menu. */
export class Extra {
  readonly a: Actor
  x = 0; y = 0; z = 0
  private hop?: {t: number, x: number, y: number, z: number, h: number}
  private at3: [number, number, number] = [0, 0, 0]
  constructor(readonly w: World, readonly who: number, costume: Actor['costume'], scale = 1) {
    this.a = new Actor(w.light, who, 0, 0)
    this.a.indoor = true; this.a.scale = scale; this.a.solid = false
    if (costume) this.a.wear(costume)
    w.scene.add(this.a.root)
  }
  at(x: number, y: number, z: number, pose: Stand = 'stand', dir = 0) {
    if (!this.hop) this.at3 = [x, y, z]
    this.x = x; this.y = y; this.z = z
    const a = this.a
    a.dir = dir; a.play = pose === 'play'; a.seated = pose === 'sit' ? 'bench' : pose === 'mat' ? 'mat' : false
    a.benchTop = pose === 'sit' ? 0 : undefined
    a.contact.visible = pose !== 'sit'
    return this
  }
  /** A light step over to another place: quick off the mark, low, and quiet on arrival. A second one starts wherever the first has got to. */
  jump(t: number, x: number, y: number, z: number, h = .2) { const [x0, y0, z0] = this.at3; this.hop = {t, x: x0, y: y0, z: z0, h}; this.x = x; this.y = y; this.z = z }
  get flying() { return !!this.hop }
  step(t: number, yaw: number, pitch: number, beat: number) {
    const a = this.a, h = this.hop
    let {x, y, z} = this
    if (h) {
      const k = clamp((t - h.t) / .17), e = 1 - (1 - k) ** 2.2
      x = h.x + (x - h.x) * e; z = h.z + (z - h.z) * e
      y = h.y + (y - h.y) * e + Math.sin(e * Math.PI) * h.h
      if (k >= 1) this.hop = undefined
    }
    this.at3 = [x, y, z]
    a.place(x, z); a.ground = y
    a.update(t, yaw, pitch, beat)
    if (a.seated !== 'bench') a.contact.visible = !this.hop
  }
  drop() { this.a.root.removeFromParent(); this.a.dispose() }
}
