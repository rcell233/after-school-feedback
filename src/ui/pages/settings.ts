// Sound and picture: a plain sheet at the left. The street goes on beside it, so that a change can be seen at once.
import {art} from '../icons'
import {clamp, inked, type Kit, type Page} from '../kit'
import {table} from '../mapInk'
import {pal, slab, type, type Pix} from '../pix'
import {back} from '../signs'
import type {Mode} from '../../world/types'

interface Row {
  id: string
  name: string
  /** What can be chosen, as words or as drawings, and what is to be said about each. */
  list: {text?: string, icon?: Mode, label?: string, note: string, cmd: string}[]
  now: number
}
const modes = ['day', 'sunset', 'night', 'rain'] as const
/** Every key there is. */
const keys: [string[], string][][] = [
  [[['W', 'A', 'S', 'D'], '走动'], [['Shift'], '按住快走'], [['E'], '互动、确认'], [['C'], '换人'], [['F'], '构图'], [['Q'], '镜头回正'], [['Z', 'X'], '转动镜头'], [['右键'], '拖着转镜头'], [['滚轮'], '拉近拉远'], [['J'], '沿路线走一段']],
  [[['M'], '地图'], [['I'], '小地图'], [['N'], '回忆手册'], [['P'], '拍照'], [['T'], '昼夜与雨天'], [['B'], '一里的纸箱'], [['G'], '社恐大爆发'], [['R'], '舞台合奏'], [['U'], '角色素材'], [['H'], '隐藏界面']],
]
const fingers: [string, string][] = [['拖动', '往那边走，松开停步'], ['点地面', '走到落点'], ['点门标', '走过去开门'], ['点物件', '走近看看'], ['点头像', '换人'], ['点天气', '昼夜与雨天'], ['右下角', '构图、拍照、菜单'], ['两指', '在地图上放大缩小']]
const pad = '手柄　左摇杆走，右摇杆看，A 互动，Y 地图'

export class Settings implements Page {
  private sel = 0
  private tab = 0
  private edge = 0
  private born: number
  /** A change that keeps the machine busy for a while: the sheet says so first. */
  private due?: {cmd: string, wait: number}
  constructor(private kit: Kit) { this.born = kit.now }
  leave() { this.kit.game.screen.pan.set(0, 0, 0) }
  /** Whoever leads stands in the part of the picture the sheet leaves free. */
  stand() {
    const s = this.kit.game.screen, {S} = this.kit, high = 2 * s.distance * Math.tan(s.cam.fov * Math.PI / 360) / s.cam.zoom
    if (S.tall) s.pan.set(0, -high * .22, 0)
    else { const k = high * s.cam.aspect * this.edge / S.w / 2; s.pan.set(-Math.cos(s.yaw) * k, 0, Math.sin(s.yaw) * k) }
  }
  private table(): Row[] {
    const g = this.kit.game, p = g.profile
    return [
      {id: 'sound', name: '声音', now: p.muted ? 1 : 0, list: [{text: '打开', cmd: 'mute', note: '脚步、海风，还有她们弹的每个音'}, {text: '静音', cmd: 'mute', note: '现在什么都听不见'}]},
      {id: 'quality', name: '画质', now: g.quality, list: [{text: '轻量', cmd: 'quality/0', note: '旧电脑也走得顺'}, {text: '标准', cmd: 'quality/1', note: '大多数电脑用这一档'}, {text: '精细', cmd: 'quality/2', note: '影子和边缘更细，要好一点的显卡'}]},
      {id: 'effects', name: '镜头特效', now: p.effects ? 0 : 1, list: [{text: '打开', cmd: 'effects', note: '远处虚一点，灯会晕开'}, {text: '关闭', cmd: 'effects', note: '每个角落都一样清楚'}]},
      {id: 'framing', name: '漫游视角', now: ['guided', 'auto', 'fixed'].indexOf(g.screen.framing.mode), list: [{text: '场景默认', cmd: 'framing/guided', note: '每个地方有自己最好看的角度'}, {text: '自动构图', cmd: 'framing/auto', note: '走到哪里，镜头自己找角度'}, {text: '固定方向', cmd: 'framing/fixed', note: '只跟着走，不自己转'}]},
      {id: 'cast', name: '角色素材', now: g.assets.originals.enabled ? 1 : 0, list: [{text: '48 × 48', cmd: 'castStyle', note: '量化过的像素小人'}, {text: '原图', cmd: 'castStyle', note: '没有量化过的原图'}]},
      {id: 'time', name: '时段', now: g.autoMode ? 0 : 1 + modes.indexOf(g.w.mode), list: [{text: '随场景', cmd: 'auto', note: '每个地方有自己的时间'}, ...modes.map(m => ({icon: m, label: this.kit.modesText[m], cmd: 'time/' + m, note: '一直是' + this.kit.modesText[m]}))]},
      {id: 'screen', name: '画面', now: document.fullscreenElement ? 1 : 0, list: [{text: '窗口', cmd: 'fullscreen', note: '留在浏览器的窗口里'}, {text: '全屏', cmd: 'fullscreen', note: '铺满整个屏幕'}]},
    ]
  }
  private pick(r: Row, i: number) {
    this.sel = this.table().findIndex(q => q.id === r.id)
    if (i === r.now || this.due) return
    this.kit.foley.play('go')
    if (r.id === 'quality') { this.due = {cmd: r.list[i].cmd, wait: 3}; return }
    this.kit.game.command(r.list[i].cmd)
  }
  private turn(n: number) { n = clamp(n, 0, 1); if (n === this.tab) return; this.tab = n; this.kit.foley.play('go') }
  key(e: KeyboardEvent) {
    const v = {ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1}[e.code], h = {ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1}[e.code], rows = this.table()
    if (e.code === 'Tab') { this.turn(1 - this.tab); return true }
    if (v) { if (!this.tab) { const n = clamp(this.sel + v, 0, rows.length - 1); if (n !== this.sel) { this.sel = n; this.kit.foley.play('move') } } return true }
    if (h) { if (this.tab) this.turn(0); else { const r = rows[this.sel], n = clamp(r.now + h, 0, r.list.length - 1); this.pick(r, n) } return true }
    if (['Enter', 'Space', 'KeyE'].includes(e.code)) { if (!e.repeat && !this.tab) { const r = rows[this.sel]; this.pick(r, (r.now + 1) % r.list.length) } return true }
    return false
  }
  draw(t: number) {
    const {kit} = this, {S, hands} = kit, {tall} = S, rows = this.table(), rise = kit.calm ? 1 : 1 - (1 - clamp((t - this.born) / .2)) ** 3
    const W = tall ? S.w : Math.min(336, Math.round(S.w * .56)), top = tall ? S.h - 344 : 0, {lit, soft: pale} = kit, ink = {...kit.ink, fat: 0}
    this.edge = tall ? 0 : W
    if (this.due && !this.due.wait--) { const {cmd} = this.due; this.due = undefined; kit.game.command(cmd) }
    S.d.save(); S.d.globalAlpha = rise; if (tall) S.d.translate(0, Math.round((1 - rise) * 24)); else S.d.translate(-Math.round((1 - rise) * 24), 0)
    // One sheet in the colour the rooms of the map lie on, and a thin light edge.
    S.rect(-24, top, W + 24, S.h - top + 24, table[kit.mode]); if (tall) S.rect(0, top - 2, W, 2, kit.dark ? '#4a5890' : '#ffffff'); else S.rect(W, 0, 2, S.h, kit.dark ? '#4a5890' : '#ffffff')
    const title = kit.name(this.tab ? kit.touch ? '怎么操作' : '所有按键' : '声音与画面', kit.tone(), 27, 3)
    S.put(title, 16, top + 14)
    /** A word one can choose: the chosen one is underlined in the colour of whoever leads. */
    const word = (id: string, x: number, y: number, o: {text?: string, icon?: Pix, on: boolean, label: string, act: () => void, enter?: () => void}) => {
      const over = hands.over === id, p = o.icon ?? type(o.text!, {...ink, fill: o.on ? lit : over ? ink.fill : pale})
      S.d.globalAlpha = rise * (o.icon && !o.on && !over ? .62 : 1); S.put(p, x, y + (o.icon ? Math.round((13 - p.height) / 2) + 1 : 0)); S.d.globalAlpha = rise
      if (o.on) S.rect(x, y + 17, p.width, 2, lit)
      hands.add(id, x - 7, y - 6, p.width + 14, 28, {label: o.label, pressed: o.on, still: !!o.enter, enter: o.enter, act: o.act})
      return p.width
    }
    let X = 17; const line = top + 14 + title.height + 8
    ;['设置', kit.touch ? '怎么操作' : '所有按键'].forEach((text, i) => { X += word('tab-' + i, X, line, {text, on: this.tab === i, label: text, act: () => this.turn(i)}) + 18 })
    const y0 = line + 40
    if (this.tab) this.help(17, y0 - 6, W - 30)
    else {
      const step = tall ? 32 : Math.min(32, Math.floor((S.h - y0 - 34) / rows.length)), left = tall ? 78 : 88
      rows.forEach((r, j) => {
        const y = y0 + j * step, on = j === this.sel
        hands.add('row-' + r.id, 0, y - 8, left - 8, step, {label: r.name, still: true, enter: () => { this.sel = j }, act: () => { this.sel = j }})
        S.put(type(r.name, {...ink, fill: on ? ink.fill : pale}), 17, y); if (on) S.rect(8, y + 3, 3, 9, lit)
        let x = left
        r.list.forEach((q, i) => { x += word(r.id + '-' + i, x, y, {text: q.text, icon: q.icon && art(q.icon), on: r.now === i, label: r.name + '：' + (q.label ?? q.text), enter: () => { this.sel = j }, act: () => this.pick(r, i)}) + (tall ? 14 : 18) })
      })
      // What the chosen setting does.
      const r = rows[this.sel]; S.put(type(this.due ? '正在重新铺路，等几秒' : r.list[Math.max(0, r.now)].note, {...ink, fill: pale}), 17, y0 + rows.length * step + 2)
    }
    S.d.restore()
    back(kit)
  }
  /** A key cap that lies flatter, for lists. */
  private caps = new Map<string, Pix>()
  private cap(k: string) {
    let p = this.caps.get(k)
    if (!p) { const q = type(k, inked), w = Math.max(16, q.width + 7); p = document.createElement('canvas'); p.width = w; p.height = 17; const d = p.getContext('2d')!; d.drawImage(slab(w, 15, {fill: '#ffffff', hi: '#ffffff', side: pal.lilac, deep: 2, r: 2}), 0, 0); d.drawImage(q, Math.round((w - q.width) / 2), 1); this.caps.set(k, p) }
    return p
  }
  private help(x: number, y: number, w: number) {
    const {kit} = this, {S} = kit, own = {fill: kit.ink.fill}, pale = {fill: kit.soft}
    if (kit.touch) fingers.forEach(([a, b], i) => { const Y = y + i * 22; S.put(this.cap(a), x, Y); S.write(b, x + 58, Y + 1, own) })
    else keys.forEach((col, i) => col.forEach(([k, text], j) => {
      let X = x + i * Math.round(w * .55); const Y = y + j * 20, end = X + (i ? 22 : 70)
      const all = k.map(q => this.cap(q)); if (!i) X = end - all.reduce((s, q) => s + q.width + 1, 0)
      for (const q of all) { S.put(q, X, Y); X += q.width + 1 }
      S.write(text, end + 6, Y + 1, own)
    }))
    // Gamepads, and which build this is and how it is drawn.
    const Y = y + (kit.touch ? 8 * 22 : 10 * 20) + 6
    if (!kit.touch) S.write(pad, x, Y, pale)
    S.write(this.about().join('　'), x, Y + (kit.touch ? 0 : 16), pale)
  }
  private about() {
    const entry = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]'), build = entry?.src.match(/\/index-([\w-]+)\.js/)?.[1] ?? 'DEV', {canvas, lens} = this.kit.game.screen, msaa = lens.beauty?.samples
    return [build + '　' + (msaa ? msaa + '× MSAA' : 'FXAA'), (canvas ? canvas.width + ' × ' + canvas.height + '　' : '') + 'DPR ' + Number(devicePixelRatio.toFixed(2))]
  }
}
