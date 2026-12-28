// A concert: the notes come down the road as letters and are to be caught at the white line.
import type {Note} from '../../world/gig'
import {clamp, line, spring, type Kit, type P2, type Page, type Tone} from '../kit'
import {chunk, pal, ramp, slab, type} from '../pix'
import {street} from '../road'

const hues: Tone[] = [ramp[0], ['#d6e6ff', '#8db5ff', '#506bc8', '#202451']], keys = ['F', 'J']
export class Concert implements Page {
  private hits = new Map<Note, number>()
  private tapped = [-9, -9]
  private chain = 0
  private grew = -9
  private told = {text: '', at: -9}
  private came: number
  constructor(private kit: Kit) { this.came = kit.now }
  leave() { this.kit.game.screen.pan.set(0, 0, 0) }
  /** The band stands clear of the road. */
  stand() { const s = this.kit.game.screen, high = 2 * s.distance * Math.tan(s.cam.fov * Math.PI / 360) / s.cam.zoom; s.pan.set(0, -high * .1, 0) }
  /** Left half of the picture for one hand, right half for the other. */
  down(at: P2) { const side = at[0] < this.kit.S.w / 2 ? 0 : 1; this.tapped[side] = this.kit.now; this.kit.game.gig?.tap(side) }
  draw(t: number) {
    const {kit} = this, {S} = kit, g = kit.game.gig
    if (!g) return
    const b = g.clock, {tall} = S, {touch} = kit, slide = Math.round(Math.pow(1 - clamp((t - this.came) / .35), 3) * 100), Y = S.h - 84 - (touch && tall ? 84 : 0) + slide, X = touch ? tall ? 40 : 134 : tall ? 66 : 128, v = (S.w - X) / 4.6, lanes = [Y + 28, Y + 60], pulse = Math.pow(1 - ((b % 1) + 1) % 1, 3)
    street(kit, Y, b * v)
    // The middle of the road, the white line, and a square for each hand.
    for (let x = X + 22 - ((b * v) % 34 + 34) % 34; x < S.w; x += 34) if (x > X + 8) S.rect(x, Y + 45, 18, 2, kit.dark ? '#a9acd0' : '#dcdff2')
    S.rect(X - 4, Y + 11, 9, S.h - Y - 11, pulse > .5 ? '#ffffff' : '#dcdff2'); for (let i = 0; i < 9; i++) S.rect(X - 4 + (i * 5) % 9, Y + 15 + i * 8, 1, 2, '#8f93b8')
    keys.forEach((k, i) => {
      const held = kit.game.keys?.has(i ? 'KeyJ' : 'KeyF') || kit.game.keys?.has(i ? 'ArrowRight' : 'ArrowLeft') || t - this.tapped[i] < .1, c = hues[i], pad = touch ? tall ? [i ? S.w / 2 + 4 : 8, S.h - 78 + slide, S.w / 2 - 12, 66] : [i ? S.w - 104 : 10, Y + 15, 94, 58] : undefined
      if (pad) {
        // One for each thumb. The whole half of the picture takes the tap; this is where the thumb rests.
        const [x, y, w, h] = pad, dip = held ? 4 : 0, p = this.letter(i, c, 5)
        S.put(slab(w, h, {fill: held ? c[0] : c[1], hi: c[0], side: c[2], deep: held ? 3 : 7, r: 6}), x, y + dip); S.put(p, x + Math.round((w - p.width) / 2), y + dip + Math.round((h - p.height) / 2))
        if (held) S.rect(X + 5, lanes[i] - 12, Math.round(S.w - X), 26, 'rgba(255,253,244,.08)')
        return
      }
      const w = tall ? 36 : 40, x = X - w - (tall ? 14 : 24), y = lanes[i] - 14 + (held ? 3 : 0)
      S.put(slab(w, 25, {fill: held ? c[0] : c[1], hi: c[0], side: c[2], deep: held ? 2 : 5, r: 4}), x, y)
      S.put(chunk(k, {face: 'KuaiLe', size: 17, fill: pal.cream, side: c[3], deep: 1, fat: 1}), x + Math.round(w / 2) - 7, y + 3)
      if (held) S.rect(X + 5, lanes[i] - 12, Math.round(S.w - X), 26, 'rgba(255,253,244,.08)')
    })
    // Letters on their way: caught ones leap up, missed ones stay behind as paint on the road.
    for (const n of g.notes) {
      const x = X + (n.beat - b) * v
      if (x > S.w + 30) break
      if (n.hit > 0 && !this.hits.has(n)) this.hits.set(n, t)
      const c = hues[n.side], y = lanes[n.side]
      if (n.hit < 0) { if (x > -30) S.mid(kit.painted(keys[n.side], 21, '#a9acd0'), x, y - 10); continue }
      if (n.hit > 0) {
        const q = (t - this.hits.get(n)!) / .34
        if (q > 1) continue
        const far = n.hit === 2 ? 22 : 13
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .4, r = 9 + far * (1 - (1 - q) ** 2), s = q < .5 ? 3 : 2; if (q < .82 || i % 2) S.rect(X + Math.cos(a) * r - 1, y + Math.sin(a) * r * .7 - 1, s, s, n.hit === 2 ? i % 2 ? pal.lemon : pal.butter : c[0]) }
        if (q < .8 || Math.floor(t * 40) % 2) { const p = this.letter(n.side, c, 5); S.put(p, X - p.width / 2, y - 17 - Math.sin(Math.min(1, q * 1.2) * Math.PI / 2) * 26) }
        continue
      }
      if (x < -30) continue
      const near = clamp(1 - Math.abs(n.beat - b) / .25), p = this.letter(n.side, c, 5)
      S.put(p, x - p.width / 2, y - 17 - Math.round(near * 2))
    }
    // How far the song has got, along the kerb.
    S.rect(0, Y + 1, S.w * clamp(b / 74.9), 2, pal.lemon)
    this.words(t, b, X, Y)
  }
  private letter(side: number, c: Tone, deep: number) { return chunk(keys[side], {face: 'KuaiLe', size: 25, fill: c[0], hi: '#ffffff', side: c[1], deep, fat: 1}) }
  private words(t: number, b: number, X: number, Y: number) {
    const {kit} = this, {S} = kit, g = kit.game.gig!, c = kit.tone(), {tall} = S
    const head = kit.name(g.song.title, c, tall ? 19 : 23); S.put(head, 14, 12)
    S.write(g.song.bpm + ' BPM', 16, 15 + head.height, line)
    // How many in a row.
    if (g.chain !== this.chain) { if (g.chain > this.chain) this.grew = t; this.chain = g.chain }
    if (g.chain > 1) { const k = clamp((t - this.grew) / .16), n = chunk(String(g.chain), {face: 'KuaiLe', size: 40, gap: 1, fill: g.chain >= 30 ? pal.lemon : pal.cream, side: g.chain >= 30 ? '#e99e45' : c[1], deep: 5, fat: 2}), y = Y - 14 - n.height - Math.round(Math.sin(k * Math.PI) * 5); S.put(n, 16, y); S.put(chunk('连击', {face: 'KuaiLe', size: 15, gap: 1, fill: pal.cream, side: c[1], deep: 2, fat: 1}), 20 + n.width, Y - 36) }
    // How well the last one was caught.
    if (g.result && b - g.statusAt < .87) {
      const id = g.result + g.statusAt; if (this.told.text !== id) this.told = {text: id, at: t}
      const k = clamp((t - this.told.at) / .2), tone = g.result === 'PERFECT' ? [pal.lemon, '#c77621'] : g.result === 'GOOD' ? ['#c9f2a0', '#3f8a45'] : ['#a9acd0', '#484a77'], p = chunk(g.result, {face: 'KuaiLe', size: 19, gap: 1, fill: tone[0], side: tone[1], deep: 3, fat: 1})
      S.put(p, Math.max(X - (tall ? 10 : 20), g.chain > 1 ? 100 : 0), Y - 28 - Math.round(spring(k) * 4))
    }
    // Counting in, and thanks.
    if (b < 0) kit.note(kit.touch ? '音符走到白线时，点左边或右边' : '音符走到白线时，按 F 或 J', Y - 46)
    else if (b < 3.6) { const n = Math.max(1, 4 - Math.floor(b)), k = spring((b % 1) / .5), p = chunk(String(n), {face: 'KuaiLe', size: 84, fill: pal.cream, side: c[1], deep: 9, fat: 2}); S.mid(p, S.w / 2, Y - 34 - Math.round(p.height * k)); S.mid(type('预备', {...line, fill: pal.cream}), S.w / 2, Y - 28) }
    else if (b > 68) { const k = spring((b - 68) / 1.2), p = chunk('谢谢大家！', {face: 'KuaiLe', size: tall ? 34 : 48, gap: 2, fill: pal.cream, side: c[1], deep: 7, fat: 2}); S.mid(p, S.w / 2, Y - 26 - Math.round(p.height * k)) }
    if (tall || kit.touch) kit.press('esc', S.w - 37, 12, {text: '×', w: 23, h: 21, label: '不弹了', cmd: 'esc'})
    else { const p = kit.act('Esc', '不弹了', kit.hands.down === 'esc'), over = kit.hands.over === 'esc' ? 1 : 0; S.put(p, S.w - 14 - p.width, 12 - over); kit.hands.add('esc', S.w - 18 - p.width, 6, p.width + 18, 34, {label: '不弹了', cmd: 'esc'}) }
  }
}
