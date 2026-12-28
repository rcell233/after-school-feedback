// The scrapbook: a quiet wall of small pictures, one for every memory. Those that have not been found yet are only a pale print of themselves.
import {route} from '../../world/stops'
import type {Place} from '../../world/types'
import {districtNames, shortName} from '../cartography'
import {clamp, spring, type Kit, type P2, type Page} from '../kit'
import {table} from '../mapInk'
import {memories, type Memory} from '../memories'
import {pen, sheet, type, type Pix} from '../pix'
import {back, solid} from '../signs'

const towns = ['shimokita', 'koenji', 'hakkei', 'enoshima', 'ochano']
const all = towns.reduce((n, d) => n + memories[d].length, 0)
/** A small picture without its edge, how far they are apart, and a whole one. */
const SMALL: P2 = [64, 46], STEP: P2 = [76, 58], W = 152, H = 100
const pale = {day: ['#bfc5e4', '#c8cee9', '#d0d5ee', '#e3e6f7'], sunset: ['#d9c2d3', '#e0cad9', '#e6d2de', '#f5e8ee'], night: ['#36447c', '#3e4d87', '#475792', '#5667a3'], rain: ['#abb7cc', '#b4bfd2', '#bcc7d8', '#d5dde8']}

/** The pictures of one part of town, once they are there. */
const sheets = new Map<string, HTMLImageElement | null>()
function sheetOf(d: string) {
  if (!sheets.has(d)) {
    sheets.set(d, null)
    const img = new Image()
    img.src = `${import.meta.env.BASE_URL}memories/${d}.webp`
    img.decode().then(() => { sheets.set(d, img) }, () => { setTimeout(() => sheets.delete(d), 4000) })
  }
  return sheets.get(d) ?? undefined
}
const prints = new Map<string, Pix>()
/** The part of a picture that matters, or a larger piece of it, in its colours or as a pale print. */
function print(d: string, i: number, tones?: readonly string[], w = SMALL[0], h = SMALL[1]): Pix | undefined {
  const img = sheetOf(d), id = [d, i, w, tones?.[0]].join()
  let p = prints.get(id)
  if (p || !img) return p
  if (prints.size > 400) prints.clear()
  const m = memories[d][i], x = clamp(m[3] - w / 2, 0, W - w), y = clamp(m[4] - h / 2, 0, H - h), g = pen(p = sheet(w, h))
  g.drawImage(img, i % 8 * W + x, Math.floor(i / 8) * H + y, w, h, 0, 0, w, h)
  if (tones) {
    const im = g.getImageData(0, 0, w, h), q = im.data, lum = Array.from({length: w * h}, (_, k) => q[k * 4] * .3 + q[k * 4 + 1] * .55 + q[k * 4 + 2] * .15), step = [.3, .62, .88].map(f => [...lum].sort((a, b) => a - b)[Math.floor(f * lum.length)]), c = tones.map(t => [1, 3, 5].map(k => parseInt(t.slice(k, k + 2), 16)))
    lum.forEach((v, k) => { q.set(c[step.filter(s => v > s).length], k * 4) })
    g.putImageData(im, 0, 0)
  }
  prints.set(id, p)
  return p
}

export class Journal implements Page {
  cursor = 'grab'
  private town: string
  private sel = 0
  private y = 0
  private goal = 0
  private most = 0
  /** When another one was chosen last. */
  private pop = -9
  private laid = false
  private held?: {y: number, last: number, speed: number}
  private cols = 5
  private view: P2 = [0, 360]
  /** Which memories have been found, and where. */
  private found = new Map<string, Place>()
  constructor(private kit: Kit) {
    this.born = kit.now
    for (const [k, v] of Object.entries(kit.game.profile.stamps)) this.found.set(v, k.split('#')[0] as Place)
    // It opens at the last thing that was found, or at the town outside.
    const last = [...this.found.keys()].at(-1), town = towns.find(d => memories[d].some(m => m[1] === last)) ?? towns.find(d => memories[d].some(m => m[0] === kit.w.id)) ?? towns[0]
    this.town = town; this.sel = Math.max(0, memories[town].findIndex(m => m[1] === last))
  }
  private count(d: string) { return memories[d].reduce((n, m) => n + +this.found.has(m[1]), 0) }
  private born: number
  private enter(d: string) {
    if (d === this.town) return
    this.town = d; this.y = this.goal = 0; this.laid = false
    this.sel = Math.max(0, memories[d].findIndex(m => this.found.has(m[1])))
    this.kit.foley.play('go')
  }
  private pick(i: number, sound: 'move' | 'go' = 'move') {
    const n = memories[this.town].length
    if (i < 0 || i >= n || i === this.sel) return
    this.pop = this.kit.now; this.sel = i
    this.kit.foley.play(sound); this.reach()
  }
  /** The wall moves until the chosen picture can be seen. */
  private reach() { const y = Math.floor(this.sel / this.cols) * STEP[1], [a, b] = this.view; this.goal = clamp(clamp(this.goal, y + STEP[1] + 10 - (b - a), y - 10), 0, this.most) }
  private open() { const m = memories[this.town][this.sel]; this.kit.foley.play('go'); this.kit.game.openMap(this.found.get(m[1]) ?? m[0]) }
  key(e: KeyboardEvent) {
    const {cols} = this, d = {ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -cols, KeyW: -cols, ArrowDown: cols, KeyS: cols}[e.code]
    if (d) { const n = memories[this.town].length, i = this.sel + d; this.pick(d === cols && i >= n && Math.floor(this.sel / cols) < Math.floor((n - 1) / cols) ? n - 1 : i); return true }
    if (e.code === 'KeyQ' || e.code === 'KeyE' || e.code === 'Tab') { const n = towns.length; this.enter(towns[(towns.indexOf(this.town) + (e.code === 'KeyQ' || e.shiftKey ? n - 1 : 1)) % n]); return true }
    if (e.code === 'Enter' || e.code === 'Space') { if (!e.repeat) this.open(); return true }
    return false
  }
  wheel(_at: P2, e: WheelEvent) { this.goal = clamp(this.goal + (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY * .5), 0, this.most) }
  down(at: P2) { this.held = {y: at[1], last: at[1], speed: 0}; this.cursor = 'grabbing' }
  move(at: P2) { const h = this.held; if (!h) return; const d = h.last - at[1]; h.last = at[1]; h.speed = d; this.y = this.goal = clamp(this.y + d, 0, this.most) }
  up() { const h = this.held; this.held = undefined; this.cursor = 'grab'; if (h) this.goal = clamp(this.goal + h.speed * 9, 0, this.most) }
  draw(_t: number, dt: number) {
    const {kit, town} = this, {S, hands} = kit, {tall} = S, [w, h] = SMALL, list = memories[town], tone = kit.tone(), {lit, soft} = kit, ink = {...kit.ink, fat: 0}
    S.d.save(); S.d.globalAlpha = kit.calm ? 1 : clamp((kit.now - this.born) / .16)
    S.rect(0, 0, S.w, S.h, table[kit.mode])
    // Its name, what has been found, and the towns.
    const title = kit.name('回忆手册', tone, 27, 3), line = 14 + title.height + 8
    S.put(title, 16, 14)
    S.put(type(`找到 ${this.found.size} / ${all}` + (tall ? '' : `　走过 ${kit.game.profile.visited.length} / ${route.flat().length} 个地方`), {...ink, fill: soft}), 16 + title.width + 12, 24)
    let X = 17
    towns.forEach((d, i) => {
      const id = 'town-' + i, on = d === town, p = type(districtNames[d], {...ink, fill: on ? lit : hands.over === id ? ink.fill : soft})
      S.put(p, X, line); if (on) S.rect(X, line + 17, p.width, 2, lit)
      hands.add(id, X - 6, line - 6, p.width + 12, 28, {label: districtNames[d] + '，' + this.count(d) + ' / ' + memories[d].length, pressed: on, act: () => this.enter(d)})
      X += p.width + (tall ? 11 : 16)
      if (on && !tall) { const n = type(this.count(d) + ' / ' + memories[d].length, {...ink, fill: soft}); S.put(n, X - 8, line); X += n.width + 8 }
    })
    // The wall. It moves behind the lines above.
    const card = tall ? 0 : W + 4 + 28, top = line + 34, foot = tall ? S.h - 152 : S.h, X0 = tall ? 12 : 17, X1 = S.w - 14 - card, cols = this.cols = Math.max(2, Math.floor((X1 - X0 + STEP[0] - w) / STEP[0])), left = tall ? Math.round((S.w - (cols * STEP[0] - STEP[0] + w)) / 2) : X0
    this.view = [top, foot]; this.most = Math.max(0, Math.ceil(list.length / cols) * STEP[1] + 8 - (foot - top))
    if (!this.laid) { this.laid = true; this.reach(); this.y = this.goal }
    this.goal = clamp(this.goal, 0, this.most); this.y += (this.goal - this.y) * Math.min(1, dt * 16); if (Math.abs(this.goal - this.y) < .3) this.y = this.goal
    const off = Math.round(this.y)
    S.within(0, top - 6, X1 + 10, foot - top + 6, () => list.forEach((m, i) => {
      const x = left + (i % cols) * STEP[0], y = top + Math.floor(i / cols) * STEP[1] - off
      if (y < top - STEP[1] || y > foot + 4) return
      const has = this.found.has(m[1]), on = i === this.sel, over = hands.over === 'memory-' + i && !on, p = print(town, i, has ? undefined : pale[kit.mode]), up = on ? Math.round(spring(clamp((kit.now - this.pop) / .2)) * 2) : 0
      if (on) S.rect(x - 4, y - 4 - up, w + 8, h + 8, lit)
      if (has || on || over) S.rect(x - 2, y - 2 - up, w + 4, h + 4, kit.dark && !has ? '#8f9bd6' : '#ffffff')
      if (p) S.put(p, x, y - up)
      hands.add('memory-' + i, x - 4, Math.max(top - 4, y - 4), w + 8, Math.min(h + 8, foot - y + 4), {label: has ? m[1] : '还没找到的回忆，在' + shortName(m[0]), pressed: on, act: () => { if (on) this.open(); else this.pick(i, 'go') }, wheel: e => this.wheel([0, 0], e), drag: (_x, d) => { this.y = this.goal = clamp(this.y - d, 0, this.most) }})
    }))
    this.show(tall ? 12 : S.w - 14 - W - 2, tall ? foot + 14 : 60, lit, soft)
    S.d.restore()
    back(kit)
  }
  /** The chosen one in full, and where that was. */
  private show(x: number, y: number, lit: string, soft: string) {
    const {kit, town, sel} = this, {S, hands} = kit, {tall} = S, m: Memory = memories[town][sel], place = this.found.get(m[1]), has = !!place, ink = {...kit.ink, fat: 0}
    const pw = tall ? 126 : W, ph = tall ? 92 : H
    const own = print(town, sel, has ? undefined : pale[kit.mode], pw, ph)
    S.rect(x - 2, y - 2, pw + 4, ph + 4, has ? '#ffffff' : pale[kit.mode][1]); if (own) S.put(own, x, y)
    const tx = tall ? x + pw + 14 : x - 2, tw = tall ? S.w - 10 - tx : pw + 6
    let Y = tall ? y - 2 : y + ph + 12
    for (const q of has ? solid(m[1], tall ? 17 : 21, tw - 4, kit.tone()) : [type('还没找到', {...ink, face: 'KuaiLe', size: tall ? 17 : 21})]) { S.put(q, tx, Y); Y += q.height + 1 }
    Y += 4
    S.write(shortName(place ?? m[0]), tx, Y, {fill: lit}); Y += 19
    const f = kit.fold(has ? '来自' + (m[2] === '合奏' ? '一起弹完的那首歌' : '“' + m[2] + '”') : this.found.size ? '走近发亮的小东西，看一看。' : '看看纸箱、海报和路边的小物件，回忆就会留在这里。', tw, 17)
    S.para(f, tx, Y, {fill: soft})
    const text = has ? '在地图上看' : '去那里找找', p = kit.act('Enter', text, hands.down === 'open'), px = tall ? tx : S.w - 14 - kit.act('Esc', '返回').width - 12 - p.width, py = tall ? S.h - 34 : S.h - 36
    S.put(p, px, py - (hands.over === 'open' ? 1 : 0))
    hands.add('open', px - 4, py - 6, p.width + 8, 42, {label: text, map: 'open', act: () => this.open()})
  }
}
