// A conversation. No box: whoever speaks leans into the picture, and every word lands as a letter of its own.
import {clamp, spring, type Kit, type Page} from '../kit'
import {chunk, pal, slab, TALK, type} from '../pix'
import {art} from '../icons'

/** Letters a second. */
const PACE = 37
export class Talk implements Page {
  rows = TALK
  private from: number
  private since = 0
  private shown = 0
  private born: number[] = []
  private zoom: number
  constructor(private kit: Kit) {
    this.from = this.since = kit.now
    const s = kit.game.screen
    // A little nearer while someone speaks.
    this.zoom = s.zoom; s.zoom = Math.max(s.zoom, 1.16); s.pan.y = -.5
  }
  leave() { const s = this.kit.game.screen; s.zoom = this.zoom; s.pan.y = 0 }
  again() { this.since = this.kit.now; this.shown = 0; this.born = [] }
  private get text() { const p = this.kit.game.page; return p?.lines[p.at] ?? '' }
  /** The rest of the line at once. False if it was all there. */
  finish() {
    if (this.shown >= this.text.length) return false
    this.shown = this.text.length
    return true
  }
  down() { this.kit.game.advance() }
  draw(t: number) {
    const {kit} = this, {S, game: g} = kit, p = g.page
    if (!p) return
    const {text} = this, n = Math.min(text.length, Math.floor((t - this.since) * PACE))
    if (n > this.shown) { this.shown = n; if (!/[\s，。！？、…「」]/.test(text[n - 1])) g.sound.talk() }
    while (this.born.length < this.shown) this.born.push(t)
    const c = p.who < 0 ? kit.tone() : kit.tone(p.who), k = spring((t - this.from) / .4), size = 19, step = size + 1, lead = 31
    const chars = [...text], face = p.who >= 0 ? S.tall ? 60 : 150 : 0, room = Math.min(S.w - (S.tall ? 40 : 60 + face), 600), most = Math.floor(room / step), per = Math.min(most, Math.ceil(chars.length / Math.ceil(chars.length / most)) + 1)
    // Never leave a closing mark alone at the start of a row.
    const rows: string[] = []
    for (let i = 0; i < chars.length;) { let n = Math.min(per, chars.length - i); while (n > 4 && i + n < chars.length && '，。、！？…）」』：；'.includes(chars[i + n])) n--; rows.push(chars.slice(i, i + n).join('')); i += n }
    const wide = Math.max(...rows.map(r => r.length)) * step, x0 = S.tall ? 20 : Math.round(Math.max(24 + face, (S.w - wide) / 2 + (face ? 60 : 0))), y0 = S.h - 34 - rows.length * lead
    if (p.who >= 0) {
      const busy = this.shown < text.length, bob = busy ? Math.floor(t * 8) % 2 * 2 : 0
      const pic = kit.sprite(kit.key(p.who), !busy && Math.floor(t * 1.7) % 11 === 10 ? 2 : 0, p.who < 4 ? 8 : 0)
      if (S.tall) S.put(pic, x0 - 24, y0 - 28 - 108 + Math.round((1 - k) * 140) - bob, 3)
      else S.put(pic, x0 - 166, S.h - 132 + Math.round((1 - k) * 140) - bob, 4)
    }
    const name = type(p.title || '……', {fill: pal.ink}), w = name.width + 14
    S.put(slab(w, 18, {fill: c[1], hi: c[0], side: c[2], deep: 3, r: 3}), x0, y0 - 28 + (1 - k) * 60); S.put(name, x0 + 7, y0 - 26 + (1 - k) * 60)
    let i = 0
    rows.forEach((r, j) => [...r].forEach((ch, u) => {
      const at = this.born[i++]
      if (at === undefined || !ch.trim()) return
      const q = clamp((t - at) / .2), p = chunk(ch, {face: 'KuaiLe', size, trim: false, fill: q < .7 ? c[0] : pal.cream, side: c[2], deep: 3, fat: 1})
      S.put(p, x0 + u * step - 2, y0 + j * lead - Math.round(Math.sin(q * Math.PI) * 9))
    }))
    if (this.shown >= text.length) S.put(art('tip'), x0 + [...rows[rows.length - 1]].length * step + 8, y0 + rows.length * lead - 18 + (Math.floor(t * 3) % 2) * 2, 2)
  }
}
