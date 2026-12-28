// The pause: a stretch of road comes up in front of the lens. Its words are painted on; the chosen one gets up, and whoever leads stands on it.
import * as T from 'three'
import {clamp, spring, type Kit, type P2, type Page} from '../kit'
import {pal} from '../pix'
import {Front} from '../stand/front'
import {dye, Extra, Lean} from '../stand/props'
import {paint, painted, road} from '../stand/road'
import {word} from '../stand/voxel'

const menu = [
  {id: 'esc', name: '继续漫游', note: '回到刚才站着的地方'},
  {id: 'map', name: '漫游地图', note: '五片街区，想去哪里都行'},
  {id: 'journal', name: '回忆手册', note: '一路捡到的小事'},
  {id: 'photo', name: '拍照', note: '把这一刻的光留下来'},
  {id: 'settings', name: '声音与画面', note: '音量、画质、时段，还有所有按键'},
  {id: 'title', name: '回到标题', note: '今天先到这里'},
] as const
/** Two columns, or a single one on an upright screen: how much of the road is seen at least, where the words lie, who waits where. */
const wide = {cols: 2, across: 17, high: 8, back: -5.4, front: 4.6, low: .3, crossing: 6.4, at: (i: number): P2 => [(i % 2 - .5) * 6 - 1.25, (Math.floor(i / 2) - 1) * 2.62 - .25], wait: [[5.6, -3.2], [6.9, -1.2], [5.9, 1]] as P2[]}
const tall: typeof wide = {cols: 1, across: 10.8, high: 20, back: -10.4, front: 9.4, low: .2, crossing: 4.1, at: i => [-1.35, (i - 2.5) * 2.95 - .3], wait: [[3.7, -5.6], [4.4, -1.4], [3.5, 3]]}
interface Entry { on: T.Group, off: T.Group, x: number, z: number, h: number, w: number, d: number, k: number }

export class Deck implements Page {
  private rig = new T.Group()
  private front: Front
  private list: Entry[]
  private crew: Extra[]
  private from: number
  private unit = 1
  private plan = innerWidth < innerHeight ? tall : wide
  private away?: number
  private sel = 0
  /** It has sunk out of sight. */
  gone = false
  constructor(private kit: Kit, private lean: Lean) {
    const {w, dark} = kit, rig = this.rig, ink = dye(pal.ink, 0), c = kit.tone()
    this.from = kit.now
    w.scene.add(rig); w.moving(b => road(b, this.plan.back, this.plan.front, c, dark, this.plan === tall ? 14 : .62, this.plan.crossing), rig)
    this.list = menu.map((m, i) => {
      const [x, z] = this.plan.at(i), px = .0575, face = {face: 'KuaiLe', size: 21, gap: 1}
      let h = 1, wide = 1, d = 1
      const off = w.moving(b => { const r = painted(b, m.name, face, px, 1.42, paint(dark)); wide = r.w; d = r.d }, rig)
      const on = w.moving(b => { h = word(b, m.name, face, {px, depth: .34, paint: dye('#fffdf4', dark ? .8 : .95), side: dye(c[1], dark ? .3 : .12), edge: ink, fat: 1}).h }, rig)
      off.position.set(x, .012, z); on.position.set(x, 0, z)
      return {on, off, x, z, h, w: wide, d, k: 0}
    })
    this.crew = [0, 1, 2, 3].map(n => new Extra(w, n, w.actors.find(a => a.who === n)?.costume ?? '', 1))
    this.front = new Front(kit)
    this.front.take(rig); this.crew.forEach(c => this.front.cast(c.a))
    kit.foley.play('open')
  }
  get open() { return this.away === undefined }
  /** The screen has been turned: this road was laid for the other way round. */
  get turned() { return this.open && this.plan !== (innerWidth < innerHeight ? tall : wide) }
  leave() { this.away ??= this.kit.now }
  drop() {
    if (this.gone) return
    this.gone = true
    this.rig.removeFromParent(); this.rig.traverse(o => (o as T.Mesh).geometry?.dispose())
    this.crew.forEach(c => c.drop()); this.front.drop()
  }
  /** Between the camera's step and the picture. The road stays square to the lens while the lens is still tilting. */
  stand(t: number, dt: number) {
    const {kit, rig} = this, {screen} = kit.game, pitch = this.lean.step(this.open, dt, screen.distance * .5), yaw = screen.yaw
    const out = this.away === undefined ? 0 : clamp((t - this.away) / .26), k = out ? 1 - out * out : 1 - Math.pow(1 - clamp((t - this.from) / .5), 3)
    if (out >= 1) return this.drop()
    const {cam} = screen, f = cam.getWorldDirection(new T.Vector3()), half = Math.tan(cam.fov * Math.PI / 360) / cam.zoom
    const deep = screen.distance * .5, unit = this.unit = 2 * deep * half * Math.min(Math.min(cam.aspect, 1.9) / this.plan.across, 1 / this.plan.high)
    const up = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion)
    rig.position.copy(cam.position).addScaledVector(f, deep).addScaledVector(up, -deep * half * this.plan.low); rig.position.y -= (1 - k) * unit * 9
    rig.rotation.y = yaw; rig.scale.setScalar(unit); rig.updateMatrixWorld()
    const p = (x: number, y: number, z: number) => rig.localToWorld(new T.Vector3(x, y, z))
    this.list.forEach((e, i) => {
      e.k = clamp(e.k + (i === this.sel ? dt * 4.6 : -dt * 8))
      e.on.scale.y = Math.max(.01, i === this.sel ? spring(e.k) : e.k); e.on.visible = e.k > .02; e.off.visible = e.k < .5
    })
    const e = this.list[this.sel], {wait} = this.plan
    let q = 0
    for (const c of this.crew) {
      const lead = c.who === kit.who, [x, z] = lead ? [e.x - e.w / 2 + .5, e.z] : wait[q++], v = p(x, lead ? e.h * e.on.scale.y : .02, z)
      c.a.scale = unit * (lead ? 1.18 : 1.3)
      if (!c.flying) c.at(v.x, v.y, v.z, 'stand', lead ? 0 : 7)
      c.step(t, yaw, pitch, t * kit.w.tempo / 60)
    }
  }
  private pick(n: number) {
    n = (n + menu.length) % menu.length
    if (!this.open || n === this.sel) return
    this.sel = n
    const lead = this.crew.find(c => c.who === this.kit.who)!, e = this.list[n], v = this.rig.localToWorld(new T.Vector3(e.x - e.w / 2 + .5, e.h, e.z))
    lead.jump(this.kit.now, v.x, v.y, v.z, this.unit * .26)
    this.kit.foley.play('move')
  }
  private confirm() { this.kit.foley.play('go'); this.kit.game.command(menu[this.sel].id) }
  /** The box of a word on the stage. */
  private box(i: number) {
    const e = this.list[i], q = [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([a, b]) => { const v = this.rig.localToWorld(new T.Vector3(e.x + a * (e.w / 2 + .3), 0, e.z + .25 - b * (e.d + .4))); return this.kit.S.at(this.kit.project(v.x, v.y, v.z)) })
    const x = Math.min(...q.map(p => p[0])), y = Math.min(...q.map(p => p[1]))
    return [x, y, Math.max(...q.map(p => p[0])) - x, Math.max(...q.map(p => p[1])) - y] as const
  }
  draw() {
    if (!this.open) return
    const {kit} = this, {S} = kit
    kit.note(menu[this.sel].note, S.h - 40)
    // The words lie in the scene; what can be pressed lies over them.
    menu.forEach((m, i) => kit.hands.add('menu-' + m.id, ...this.box(i), {label: m.name, still: true, enter: () => this.pick(i), act: () => { this.pick(i); this.confirm() }}))
  }
  key(e: KeyboardEvent) {
    const {cols} = this.plan, d = {ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -cols, KeyW: -cols, ArrowDown: cols, KeyS: cols}[e.code]
    if (d) { this.pick(this.sel + d); return true }
    if (['Enter', 'Space', 'KeyE'].includes(e.code)) { if (!e.repeat) this.confirm(); return true }
    return false
  }
}
