// The camera: four corners and a shutter. Everything else on the picture is what will be on the picture.
import {atlas} from '../../world/stops'
import {clamp, line, signal, spring, type Kit, type Page} from '../kit'
import {bake, pal, pen, sheet, slab, type, type Pix} from '../pix'
import {back} from '../signs'

/** One corner of the frame, turned four ways. */
const corner = (() => { const on = (x: number, y: number) => x >= 1 && y >= 1 && (x < 4 && y < 20 || y < 4 && x < 20), p = bake(21, 21, (x, y) => { if (on(x, y)) return pal.cream; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (on(x + i, y + j)) return pal.ink }); return [0, 1, 2, 3].map(k => { const c = sheet(21, 21), d = pen(c); d.translate(k & 1 ? 21 : 0, k & 2 ? 21 : 0); d.scale(k & 1 ? -1 : 1, k & 2 ? -1 : 1); d.drawImage(p, 0, 0); return c }) })()
const PW = 120, PH = 68

export class Photo implements Page {
  /** Nothing on the picture at all. */
  clean = false
  private came: number
  private print?: {pix: Pix, at: number}
  /** What the lens was set to, and when it was last turned. */
  private lens = {zoom: 0, focus: 0, zoomed: -9, focused: -9}
  constructor(private kit: Kit) { this.came = kit.now }
  /** The picture has just been drawn without anything on it: a small print of it comes out below. */
  take(world: HTMLCanvasElement) {
    const {kit} = this, k = Math.max(PW / world.width, PH / world.height), w = PW / k, h = PH / k, c = sheet(PW + 10, PH + 28), d = pen(c)
    d.drawImage(slab(PW + 10, PH + 25, {fill: '#ffffff', hi: '#ffffff', side: pal.lilac, deep: 3, r: 2}), 0, 0)
    // Down in two steps, then to a few shades, as every picture in this town.
    const half = document.createElement('canvas'), e = half.getContext('2d')!, small = document.createElement('canvas'), f = small.getContext('2d', {willReadFrequently: true})!
    half.width = PW * 3; half.height = PH * 3; small.width = PW; small.height = PH
    for (const q of [e, f]) { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high' }
    e.drawImage(world, (world.width - w) / 2, (world.height - h) / 2, w, h, 0, 0, PW * 3, PH * 3); f.drawImage(half, 0, 0, PW, PH)
    const im = f.getImageData(0, 0, PW, PH), px = im.data
    for (let i = 0; i < px.length; i += 4) for (let n = 0; n < 3; n++) px[i + n] = Math.min(255, Math.round((px[i + n] + ((i >> 2) % PW + Math.floor((i >> 2) / PW)) % 2 * 7) / 17) * 17)
    f.putImageData(im, 0, 0)
    d.fillStyle = pal.ink; d.fillRect(4, 4, PW + 2, PH + 2); d.drawImage(small, 5, 5)
    const name = type(atlas[kit.w.id].title, {fill: pal.slate}), date = type(kit.times[kit.mode], {fill: '#e99e45'})
    d.drawImage(name, 6, PH + 8); d.drawImage(date, PW + 4 - date.width, PH + 8)
    this.print = {pix: c, at: kit.now}
  }
  draw(t: number) {
    const {kit} = this, {S, hands} = kit, {tall} = S, shot = this.print, since = shot ? t - shot.at : 9
    // The shutter: the picture closes for the blink of an eye.
    if (since < .09) S.rect(0, 0, S.w, S.h, since < .045 ? pal.ink : 'rgba(255,253,244,.55)')
    if (this.clean) return
    // The corners stand at the very edge: whatever is between them is what is kept.
    const s = kit.game.screen, k = spring((t - this.came) / .3), m = Math.round(10 - (1 - k) * 34), x1 = S.w - m - 21, y1 = S.h - m - 21, row = S.h - (tall ? 40 : 41), cx = Math.round(S.w / 2), cy = Math.round(S.h / 2), by = S.h - (tall ? 92 : 58)
    S.put(corner[0], m, m); S.put(corner[1], x1, m); S.put(corner[2], m, y1); S.put(corner[3], x1, y1)
    // Zoom and focus are only shown while a hand is on them.
    const {lens} = this
    if (lens.zoom !== s.zoom) { if (lens.zoom) lens.zoomed = t; lens.zoom = s.zoom }
    if (lens.focus !== s.focusShift) { lens.focused = t; lens.focus = s.focusShift }
    const fade = (at: number, stay: number, draw: () => void) => { const a = clamp((at + stay - t) / .3); if (a > 0) { S.d.save(); S.d.globalAlpha = a; draw(); S.d.restore() } }
    fade(lens.zoomed, 1.2, () => S.mid(type('×' + s.zoom.toFixed(1), line), cx, by - 22))
    fade(Math.max(lens.focused, shot ? shot.at - .7 : -9), 1.2, () => {
      const tight = since < .4 ? 3 : 0, c = since < .4 ? pal.lemon : pal.cream
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const X = cx + a * (19 - tight), Y = cy + b * (14 - tight); S.rect(X - 1 - (a > 0 ? 5 : 0), Y - 1, 8, 3, pal.ink); S.rect(X - 1, Y - 1 - (b > 0 ? 5 : 0), 3, 8, pal.ink); S.rect(X - (a > 0 ? 5 : 0), Y, 6, 1, c); S.rect(X, Y - (b > 0 ? 5 : 0), 1, 6, c) }
    })
    // The shutter.
    const bx = cx - 23, over = hands.over === 'capture', down = hands.down === 'capture' || since < .16
    S.put(slab(46, 44, {fill: '#fffdf4', hi: '#ffffff', side: pal.lilac, deep: 4, r: 20}), bx, by)
    S.put(slab(36, 32, {fill: over ? signal[0] : signal[1], hi: signal[0], side: signal[2], deep: down ? 1 : over ? 6 : 5, r: 15}), bx + 5, by + (down ? 8 : over ? 3 : 4))
    hands.add('capture', bx, by - 4, 46, 52, {label: '保存照片', cmd: 'capture', still: true})
    // What else the hands can do is said once, and goes.
    if (kit.touch) {
      kit.press('resetLens', 38, row, {text: '复位', w: 42, h: 21, cmd: 'resetLens'}); kit.press('hideUI', 84, row, {text: '净屏', w: 42, h: 21, cmd: 'hideUI'})
      if (!tall) kit.press('esc', S.w - 80, row, {text: '返回', w: 42, h: 21, cmd: 'esc'})
      fade(this.came, 5, () => S.mid(type('拖动取景　净屏后点一下恢复', line), cx, by - 40))
    } else {
      const say = ['拖动转向　滚轮变焦　R 复位　H 净屏', 'WASD 移镜　IK 升降　[ ] 对焦']
      if (!tall) {
        if (!shot) fade(this.came, 6, () => say.forEach((q, i) => S.write(q, 38, row - 12 + i * 17, line)))
        const p = kit.act('Esc', '返回', hands.down === 'esc'), up = hands.over === 'esc' ? 1 : 0
        S.put(p, S.w - 38 - p.width, row - up); hands.add('esc', S.w - 42 - p.width, row - 5, p.width + 8, 32, {label: '返回漫游', cmd: 'esc'})
      } else if (!shot) fade(this.came, 6, () => say.forEach((q, i) => S.mid(type(q, line), cx, by - 58 + i * 17)))
    }
    if (tall) back(kit)
    // The print slides in from the side, waits, and goes.
    if (shot && since > .12 && since < 3.3) {
      const a = spring(clamp((since - .12) / .4)), z = clamp((since - 3) / .3), w = shot.pix.width, X = 38 - Math.round((w + 44) * (1 - a + z * z)), Y = (tall ? by - 4 : row + 22) - shot.pix.height
      S.put(shot.pix, X, Y); const wet = clamp(1 - (since - .4) / .9); if (wet > 0) { S.d.globalAlpha = wet; S.rect(X + 5, Y + 5, PW, PH, '#51475b'); S.d.globalAlpha = 1 }
    }
  }
}
