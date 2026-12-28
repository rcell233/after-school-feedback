// Walking about: the name of the place and its weather, whoever leads, a small map, and a way to the menu. Nothing covers the walkers, and nothing goes away while they walk.
import {clamp, line, signal, spring, type Kit, type Page} from '../kit'
import {art} from '../icons'
import {Corner} from '../corner'
import type {Box, Marks} from '../marks'
import {Minimap} from '../minimap'
import {bake, inPlate, pal, plate, slab, TALK, type, wide, type Pix} from '../pix'
import type {Names} from '../stand/names'

/** The strip of the train on the way: how it is drawn is told by `hint` of the traffic. */
interface Ride { name: string, sub: string, progress: number, color: string, change: boolean, passing?: number }

const inner = wide(23), outer = wide(25), ring = bake(50, 50, (x, y) => inPlate(x, y, 50, 50, 25, outer) && !inPlate(x - 2, y - 2, 46, 46, 23, inner) ? pal.cream : 0)

export class Roam implements Page {
  readonly map: Minimap
  private me: Corner
  private tip = {text: '', icon: undefined as Pix | undefined, at: -9}
  private rail = {k: 0, last: undefined as Ride | undefined, name: '', at: -9}
  constructor(private kit: Kit, private names: Names, private marks: Marks) {
    this.me = new Corner(kit)
    this.map = new Minimap(kit)
  }
  toast(text: string, icon?: Pix) { this.tip = {text: text.replace(/　+/g, ' '), icon, at: this.kit.now} }
  draw(t: number, dt: number) {
    const {kit, marks} = this, {S, hands} = kit, boxes: Box[] = []
    // Where they are, and what the sky is doing. The weather is a button.
    const c = kit.tone(), title = this.names.title, head = kit.name(title, c), slide = Math.round((1 - this.names.slide) * (head.width + 20))
    S.put(head, 14 - slide, 12)
    const over = hands.over === 'time', sub = type(`${kit.modesText[kit.mode]}　${kit.times[kit.mode] ?? ''}`.trim(), {...line, fill: over ? pal.lemon : pal.cream}), y = 15 + head.height
    S.put(art(kit.mode), 16, y + 1 - (over ? 1 : 0)); S.put(sub, 34, y - (over ? 1 : 0))
    hands.add('time', 12, y - 3, sub.width + 28, 20, {label: '切换时段与天气，现在是' + kit.modesText[kit.mode], cmd: 'time'})
    boxes.push([0, 0, 24 + head.width, y + 20])
    boxes.push(this.me.draw(t, dt))
    const b = this.map.draw(t, dt)
    if (b) boxes.push(b)
    boxes.push(kit.touch ? this.tools() : this.esc())
    // An upright screen has no room between the name and the map: what comes and goes hangs below both.
    const top = S.tall ? Math.max(b ? b[3] + 2 : 0, y + 24) : 10, strip = this.strip(t, dt, top)
    if (strip) boxes.push(strip)
    const said = this.notice(t, strip ? strip[3] + 4 : top + 2)
    if (said) boxes.push(said)
    if (this.stick) this.pad()
    const {u} = S
    marks.step(true, boxes.map(q => q.map(v => v * u) as unknown as Box), S.unit(TALK))
    marks.hint(t, true)
  }
  /** Behind a page nothing out there may be pressed. */
  rest() { this.marks.step(false, [], 1); this.marks.hint(0, false) }
  private esc(): Box {
    const {kit} = this, {S, hands} = kit, over = hands.over === 'pause', p = kit.act('Esc', '菜单', hands.down === 'pause'), x = S.w - 14 - p.width, y = S.h - 36
    S.put(p, x, y - (over ? 1 : 0))
    hands.add('pause', x - 4, y - 6, p.width + 18, 42, {label: '菜单', cmd: 'pause'})
    return [x - 8, y - 6, S.w, S.h]
  }
  /** For fingers: the same things the keys would do. */
  private tools(): Box {
    const {kit} = this, {S} = kit, y = S.h - 42, x = S.w - 14 - 28
    kit.press('pause', x, y, {icon: art('list'), w: 28, h: 24, label: '菜单', cmd: 'pause'})
    kit.press('photo', x - 34, y, {icon: art('camera', kit.tone()[1], kit.tone()[2]), w: 28, h: 24, label: '拍照', cmd: 'photo'})
    kit.press('compose', x - 68, y, {icon: art('frame'), w: 28, h: 24, label: '构图', cmd: 'compose'})
    return [x - 74, y - 6, S.w, S.h]
  }

  // ——— On the way by rail: a stretch of track with the train on it, under the name of the line.
  private strip(t: number, dt: number, top: number): Box | undefined {
    const {kit, rail} = this, {S, hands} = kit, g = kit.game, ride = g.traffic?.hint as Ride | undefined
    if (ride) rail.last = ride
    rail.k = clamp(rail.k + (ride ? dt / .24 : -dt / .18))
    const r = rail.last
    if (!rail.k || !r) return
    if (rail.name !== r.name) { rail.name = r.name; rail.at = t }
    const c = kit.hue('#' + r.color)
    const choose = !!ride && g.w.id === 'train' && g.traffic?.signal?.phase === 'board', roll = r.progress > 0 && r.progress < 1
    const over = choose && hands.over === 'station', a = type(r.name.replace(/　+/g, ' '), {...line, fill: over ? pal.lemon : pal.cream}), b = type(r.sub.replace(/　+/g, ' '), {...line, fill: '#dcdff2'})
    const w = Math.max(168, a.width, b.width), h = 50, away = 1 - spring(rail.k), x = Math.round((S.w - w) / 2 - (S.tall ? away * S.w : 0)), y = Math.round(top - (S.tall ? 0 : away * (h + 20))), mid = x + w / 2, bump = Math.max(0, 1 - (t - rail.at) / .2)
    S.mid(a, mid, y - Math.round(bump * 3)); S.mid(b, mid, y + 16)
    // One thin line in the colour of the railway as far as they have come. The train is where it is on the way.
    const X = Math.round(mid - 84), W = 168, Y = y + 44, at = Math.round(X + clamp(r.progress) * (W - 19))
    S.rect(X - 1, Y - 1, W + 2, 4, pal.ink); S.rect(X, Y, W, 2, pal.cream)
    if (at > X) S.rect(X, Y, at - X, 2, c[1])
    S.put(this.car(r.color, c), at, Y - 6 - (roll && Math.floor(t * 9) % 4 === 0 ? 1 : 0))
    if (choose) hands.add('station', x, y, w, h + 4, {label: '选择目的地', cmd: 'pickStation'})
    return [x - 6, S.tall ? y : 0, x + w + 6, y + h + 6]
  }
  private cars = new Map<string, Pix>()
  private car(id: string, c: readonly string[]) {
    let p = this.cars.get(id)
    if (!p) {
      p = plate(19, 8, {fill: '#eef1ff', hi: '#ffffff', lo: c[1], line: pal.ink, r: 1})
      const q = document.createElement('canvas'); q.width = 19; q.height = 8
      const d = q.getContext('2d')!
      d.drawImage(p, 0, 0); d.fillStyle = pal.sea
      for (const x of [2, 6, 10, 14]) d.fillRect(x, 2, 3, 2)
      d.fillStyle = c[1]; d.fillRect(1, 5, 17, 1)
      this.cars.set(id, p = q)
    }
    return p
  }

  /** Something has happened: it drops in from above, and goes the same way. */
  private notice(t: number, y: number): Box | undefined {
    const k = t - this.tip.at
    if (k > 2.3 || !this.tip.text) return
    return this.kit.note(this.tip.text, Math.round(y - 34 * (1 - spring(k / .4)) - 46 * clamp((k - 2) / .3)), this.tip.icon)
  }
  /** Notices also appear over other pages. */
  over(t: number) { this.notice(t, 12) }

  // ——— A thumb on the glass: a ring on the ground and the way it is pushed.
  stick?: {at: [number, number], to: [number, number]}
  private pad() {
    const {S} = this.kit, {at, to} = this.stick!, [x, y] = S.at(at), c = signal
    S.d.globalAlpha = .45; S.mid(plate(56, 56, {fill: pal.night, line: pal.ink, r: 26}), x, y - 28); S.d.globalAlpha = 1
    S.mid(ring, x, y - 25)
    S.mid(slab(24, 22, {fill: c[1], hi: c[0], side: c[2], deep: 4, r: 10}), x + to[0] * 19, y - 13 + to[1] * 19)
  }
}
